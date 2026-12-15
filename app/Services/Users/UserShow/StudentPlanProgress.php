<?php

namespace App\Services\Users\UserShow;

use App\Enums\ParticipantStatus;
use App\Models\CurriculumRequirement;
use App\Models\ProjectPeriodParticipant;
use App\Models\Repository;
use App\Models\StudentProfile;

class StudentPlanProgress
{
    /**
     * A plan requirement is fulfilled when the student has a linked repository
     * for that project type, or a participation marked completed.
     *
     * @return list<array<string, mixed>>
     */
    public function build(StudentProfile $profile): array
    {
        $profile->loadMissing([
            'curriculum.requirements.projectType:id,name,code',
            'user',
        ]);

        $user = $profile->user;
        if ($user === null || $profile->curriculum === null) {
            return [];
        }

        $participations = ProjectPeriodParticipant::query()
            ->where('user_id', $user->id)
            ->with(['period.projectType:id,code', 'curriculumRequirement'])
            ->get();

        $repositories = $user->repositories()
            ->with('projectType:id,code')
            ->get(['repositories.id', 'project_type_id', 'project_period_id']);

        return $profile->curriculum->requirements
            ->map(function (CurriculumRequirement $requirement) use ($participations, $repositories): array {
                $typeCode = $requirement->projectType?->code;

                $matchingParticipations = $participations->filter(function (ProjectPeriodParticipant $row) use ($requirement, $typeCode): bool {
                    if ($row->curriculum_requirement_id === $requirement->id) {
                        return true;
                    }

                    return $typeCode !== null
                        && $row->period?->projectType?->code === $typeCode;
                });

                $hasCompletedParticipation = $matchingParticipations
                    ->contains(fn (ProjectPeriodParticipant $row): bool => $row->status === ParticipantStatus::Completed);

                $hasEnrolled = $matchingParticipations
                    ->contains(fn (ProjectPeriodParticipant $row): bool => $row->status === ParticipantStatus::Enrolled);

                $hasRepository = $repositories->contains(
                    fn (Repository $repo): bool => $typeCode !== null && $repo->projectType?->code === $typeCode,
                );

                $state = 'pending';
                if ($hasCompletedParticipation || $hasRepository) {
                    $state = 'completed';
                } elseif ($hasEnrolled) {
                    $state = 'in_progress';
                }

                $outsidePlan = $matchingParticipations
                    ->contains(fn (ProjectPeriodParticipant $row): bool => filled($row->override_reason));

                $stateLabel = match ($state) {
                    'completed' => 'Cumplido',
                    'in_progress' => 'En curso',
                    default => 'Pendiente',
                };

                return [
                    'id' => $requirement->id,
                    'term_number' => $requirement->term_number,
                    'project_type' => $requirement->projectType?->name,
                    'project_type_code' => $typeCode,
                    'is_mandatory' => (bool) $requirement->is_mandatory,
                    'state' => $state,
                    'state_label' => $stateLabel,
                    'outside_plan' => $outsidePlan,
                ];
            })
            ->values()
            ->all();
    }
}
