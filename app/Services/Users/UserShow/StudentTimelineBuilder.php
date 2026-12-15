<?php

namespace App\Services\Users\UserShow;

use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\CurriculumRequirement;
use App\Models\CurriculumStage;
use App\Models\StudentProfile;
use App\Models\StudentStageRecord;

class StudentTimelineBuilder
{
    /**
     * @return array{
     *     generation: string|null,
     *     estimated_graduation: string|null,
     *     stages: list<array<string, mixed>>,
     *     nodes: list<array<string, mixed>>,
     *     markers: list<array<string, mixed>>
     * }
     */
    public function build(StudentProfile $profile): array
    {
        $profile->loadMissing([
            'curriculum.stages.educationLevel:id,code,name',
            'curriculum.requirements.projectType:id,name,code',
            'stageRecords.curriculumStage',
            'termAcademicPeriod:id,code,name,sequence',
            'entryAcademicPeriod:id,code,name,sequence',
        ]);

        $curriculum = $profile->curriculum;
        $stages = $curriculum?->stages ?? collect();
        $currentTerm = $profile->current_term;
        $anchor = $profile->termAcademicPeriod;

        $stagePayload = $stages
            ->sortBy('position')
            ->values()
            ->map(function (CurriculumStage $stage) use ($profile): array {
                $record = $profile->stageRecords
                    ->first(fn (StudentStageRecord $row): bool => $row->curriculum_stage_id === $stage->id);

                return [
                    'id' => $stage->id,
                    'position' => $stage->position,
                    'first_term_number' => $stage->first_term_number,
                    'total_terms' => $stage->total_terms,
                    'last_term_number' => $stage->last_term_number,
                    'degree_title' => $stage->degree_title,
                    'education_level' => $stage->educationLevel?->name,
                    'status' => $record?->status->value,
                    'status_label' => $record?->status->label(),
                ];
            })
            ->all();

        $nodes = [];
        foreach ($stages->sortBy('first_term_number') as $stage) {
            for ($term = $stage->first_term_number; $term <= $stage->last_term_number; $term++) {
                $nodes[] = $this->buildNode($term, $currentTerm, $profile->academic_status, $anchor);
            }
        }

        $markers = ($curriculum?->requirements ?? collect())
            ->map(fn (CurriculumRequirement $requirement): array => [
                'term_number' => $requirement->term_number,
                'project_type' => $requirement->projectType?->name,
                'project_type_code' => $requirement->projectType?->code,
                'is_mandatory' => (bool) $requirement->is_mandatory,
            ])
            ->values()
            ->all();

        return [
            'generation' => $profile->generation,
            'estimated_graduation' => $this->estimateGraduationLabel($profile, $stages),
            'stages' => $stagePayload,
            'nodes' => $nodes,
            'markers' => $markers,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildNode(
        int $term,
        ?int $currentTerm,
        AcademicStatus $academicStatus,
        ?AcademicPeriod $anchor,
    ): array {
        $state = 'pending';
        if ($currentTerm !== null && $term < $currentTerm) {
            $state = 'completed';
        } elseif ($currentTerm !== null && $term === $currentTerm) {
            $state = match ($academicStatus) {
                AcademicStatus::Active => 'current',
                AcademicStatus::TemporaryLeave => 'paused',
                AcademicStatus::Dropped => 'dropped',
                default => 'current',
            };
        }

        $period = null;
        if (
            $anchor !== null
            && $currentTerm !== null
            && $term >= $currentTerm
        ) {
            $targetSequence = $anchor->sequence + ($term - $currentTerm);
            $projected = AcademicPeriod::query()
                ->where('sequence', $targetSequence)
                ->first(['id', 'code', 'name']);
            if ($projected !== null) {
                $period = [
                    'id' => $projected->id,
                    'code' => $projected->code,
                    'name' => $projected->name,
                ];
            }
        }

        $stateLabel = match ($state) {
            'completed' => 'Cursado',
            'current' => 'Actual',
            'paused' => 'En pausa',
            'dropped' => 'Baja',
            default => 'Pendiente',
        };

        return [
            'term_number' => $term,
            'state' => $state,
            'state_label' => $stateLabel,
            'period' => $period,
        ];
    }

    /**
     * @param  \Illuminate\Support\Collection<int, CurriculumStage>  $stages
     */
    private function estimateGraduationLabel(StudentProfile $profile, $stages): ?string
    {
        $anchor = $profile->termAcademicPeriod;
        $currentTerm = $profile->current_term;
        $lastTerm = $stages->max(fn (CurriculumStage $stage): int => $stage->last_term_number);

        if ($anchor === null || $currentTerm === null || $lastTerm === null || $lastTerm < $currentTerm) {
            return null;
        }

        $targetSequence = $anchor->sequence + ($lastTerm - $currentTerm);
        $period = AcademicPeriod::query()
            ->where('sequence', $targetSequence)
            ->first(['name']);

        return $period?->name;
    }
}
