<?php

namespace App\Services\Academic;

use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\CurriculumRequirement;
use App\Models\ProjectType;
use App\Models\StudentProfile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

final class TermProjection
{
    public function hasAnchor(StudentProfile $profile): bool
    {
        return $profile->term_academic_period_id !== null
            && $profile->current_term !== null;
    }

  /**
   * §9.1: sequence_objetivo = A.sequence + (R.term_number − T)
   */
    public function targetSequence(StudentProfile $profile, int $requirementTermNumber): ?int
    {
        if (! $this->hasAnchor($profile)) {
            return null;
        }

        $currentTerm = (int) $profile->current_term;

        if ($requirementTermNumber < $currentTerm) {
            return null;
        }

        $anchor = $profile->relationLoaded('termAcademicPeriod')
            ? $profile->termAcademicPeriod
            : AcademicPeriod::query()->find($profile->term_academic_period_id);

        if ($anchor === null) {
            return null;
        }

        return $anchor->sequence + ($requirementTermNumber - $currentTerm);
    }

    public function isConfirmedAtPeriod(StudentProfile $profile, AcademicPeriod $period): bool
    {
        return $profile->term_academic_period_id === $period->id;
    }

    /**
     * @return Collection<int, array{
     *     student_profile_id: int,
     *     user_id: int,
     *     student_number: string|null,
     *     full_name: string,
     *     career_id: int,
     *     current_term: int,
     *     confirmed: bool,
     *     requirement_term_number: int,
     * }>
     */
    public function eligibleStudentsForProjectPeriod(
        AcademicPeriod $period,
        ProjectType $projectType,
        ?array $careerIds = null,
    ): Collection {
        $query = StudentProfile::query()
            ->with(['user:id,first_name,last_name,second_last_name', 'termAcademicPeriod', 'curriculum.requirements'])
            ->where('academic_status', AcademicStatus::Active)
            ->whereNotNull('curriculum_id');

        if ($careerIds !== null && $careerIds !== []) {
            $query->whereIn('career_id', $careerIds);
        }

        $results = collect();

        /** @var StudentProfile $profile */
        foreach ($query->cursor() as $profile) {
            if (! $this->hasAnchor($profile)) {
                continue;
            }

            $requirements = $profile->curriculum?->requirements
                ->where('project_type_id', $projectType->id) ?? collect();

            foreach ($requirements as $requirement) {
                if (! $this->projectsRequirementOntoPeriod($profile, $requirement, $period)) {
                    continue;
                }

                $results->push([
                    'student_profile_id' => $profile->id,
                    'user_id' => $profile->user_id,
                    'student_number' => $profile->student_number,
                    'full_name' => $profile->user?->fullName() ?? '',
                    'career_id' => $profile->career_id,
                    'current_term' => (int) $profile->current_term,
                    'confirmed' => $this->isConfirmedAtPeriod($profile, $period),
                    'requirement_term_number' => $requirement->term_number,
                ]);

                break;
            }
        }

        return $results->values();
    }

    public function projectsRequirementOntoPeriod(
        StudentProfile $profile,
        CurriculumRequirement $requirement,
        AcademicPeriod $period,
    ): bool {
        $target = $this->targetSequence($profile, $requirement->term_number);

        return $target !== null && $target === $period->sequence;
    }

    /**
     * @return array<int, array{
     *     project_type_id: int,
     *     project_type_code: string,
     *     project_type_name: string,
     *     expected_students: int,
     *     confirmed_students: int,
     *     unconfirmed_students: int,
     * }>
     */
    public function expectedByProjectType(AcademicPeriod $period, ?array $careerIds = null): array
    {
        $types = ProjectType::query()
            ->active()
            ->where('requires_term', true)
            ->where('code', '!=', 'special_project')
            ->ordered()
            ->get();

        $summary = [];

        foreach ($types as $type) {
            $eligible = $this->eligibleStudentsForProjectPeriod($period, $type, $careerIds);
            $confirmed = $eligible->where('confirmed', true)->count();
            $summary[] = [
                'project_type_id' => $type->id,
                'project_type_code' => $type->code,
                'project_type_name' => $type->name,
                'expected_students' => $eligible->count(),
                'confirmed_students' => $confirmed,
                'unconfirmed_students' => $eligible->count() - $confirmed,
            ];
        }

        return $summary;
    }

    public function countStudentsWithoutAnchor(Builder $query): int
    {
        return (clone $query)->where(function (Builder $inner): void {
            $inner->whereNull('term_academic_period_id')
                ->orWhereNull('current_term');
        })->count();
    }
}