<?php

namespace App\Services\Repositories;

use App\Models\CurriculumRequirement;
use App\Models\CurriculumStage;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\Repository;
use App\Models\StudentProfile;
use Illuminate\Validation\ValidationException;

class RepositoryPlanSnapshotService
{
    /** Level of the plan stage the enrollment belongs to; the student's level otherwise (REP-R17). */
    public function educationLevelId(ProjectPeriodParticipant $participant, StudentProfile $profile): ?int
    {
        $requirement = $participant->curriculumRequirement;

        if ($requirement !== null && $participant->term_number !== null) {
            $stage = CurriculumStage::query()
                ->where('curriculum_id', $requirement->curriculum_id)
                ->get()
                ->first(fn (CurriculumStage $item): bool => $item->containsTerm((int) $participant->term_number));

            if ($stage !== null) {
                return $stage->education_level_id;
            }
        }

        return $profile->education_level_id;
    }

    public function validatePlanConstraints(Repository $repository): void
    {
        $this->assertRequirementBelongsToRepositoryCareer($repository);
    }

    public function syncAcademicPeriodFromPeriod(Repository $repository): void
    {
        if ($repository->project_period_id === null) {
            return;
        }

        $period = ProjectPeriod::query()->find($repository->project_period_id);
        if ($period === null) {
            return;
        }

        if (
            $repository->academic_period_id !== null
            && (int) $repository->academic_period_id !== (int) $period->academic_period_id
        ) {
            throw ValidationException::withMessages([
                'project_period_id' => 'El periodo escolar del repositorio debe coincidir con el del periodo de proyecto.',
            ]);
        }

        $repository->academic_period_id = $period->academic_period_id;
    }

    private function assertRequirementBelongsToRepositoryCareer(Repository $repository): void
    {
        if ($repository->curriculum_requirement_id === null || $repository->career_id === null) {
            return;
        }

        $requirement = CurriculumRequirement::query()
            ->with('curriculum:id,career_id')
            ->find($repository->curriculum_requirement_id);

        if (
            $requirement === null
            || (int) $requirement->curriculum?->career_id !== (int) $repository->career_id
        ) {
            throw ValidationException::withMessages([
                'curriculum_requirement_id' => 'El requisito del plan no corresponde a la carrera del repositorio.',
            ]);
        }
    }
}
