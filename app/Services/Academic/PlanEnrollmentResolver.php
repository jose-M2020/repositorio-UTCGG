<?php

namespace App\Services\Academic;

use App\Enums\AcademicStatus;
use App\Models\CurriculumRequirement;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class PlanEnrollmentResolver
{
    /**
     * @return array{
     *     term_number: int|null,
     *     curriculum_requirement_id: int|null,
     *     override_reason: string|null,
     * }
     */
    public function resolve(
        ProjectPeriod $period,
        User $user,
        ?string $overrideReason,
    ): array {
        $profile = $user->studentProfile;

        if ($profile === null) {
            throw ValidationException::withMessages([
                'participants' => sprintf('%s no tiene perfil de alumno.', $user->fullName()),
            ]);
        }

        if ($profile->academic_status !== AcademicStatus::Active) {
            throw ValidationException::withMessages([
                'participants' => sprintf(
                    '%s no esta activo academicamente (%s).',
                    $user->fullName(),
                    $profile->academic_status->label(),
                ),
            ]);
        }

        $currentTerm = $profile->current_term;
        if ($currentTerm === null) {
            throw ValidationException::withMessages([
                'participants' => sprintf('%s no tiene cuatrimestre actual en su plan.', $user->fullName()),
            ]);
        }

        $projectType = $period->relationLoaded('projectType')
            ? $period->projectType
            : ProjectType::query()->find($period->project_type_id);

        if ($projectType === null) {
            throw ValidationException::withMessages([
                'participants' => 'El periodo no tiene un tipo de proyecto valido.',
            ]);
        }

        $trimmedOverride = blank($overrideReason) ? null : trim((string) $overrideReason);

        if ($profile->curriculum_id === null) {
            return $this->resolveWithoutCurriculum($projectType, $currentTerm, $user, $trimmedOverride);
        }

        $requirements = CurriculumRequirement::query()
            ->where('curriculum_id', $profile->curriculum_id)
            ->where('project_type_id', $projectType->id)
            ->get();

        $matching = $requirements->firstWhere('term_number', $currentTerm);
        if ($matching !== null) {
            return [
                'term_number' => $currentTerm,
                'curriculum_requirement_id' => $matching->id,
                'override_reason' => null,
            ];
        }

        if ($requirements->isNotEmpty()) {
            $this->assertOverridePresent($trimmedOverride, $user, 'cuatrimestre');

            return [
                'term_number' => $currentTerm,
                'curriculum_requirement_id' => null,
                'override_reason' => $trimmedOverride,
            ];
        }

        return $this->resolveWithoutCurriculum($projectType, $currentTerm, $user, $trimmedOverride);
    }

    /**
     * @return array{
     *     term_number: int,
     *     curriculum_requirement_id: null,
     *     override_reason: string|null,
     * }
     */
    private function resolveWithoutCurriculum(
        ProjectType $projectType,
        int $currentTerm,
        User $user,
        ?string $overrideReason,
    ): array {
        if ($projectType->requires_term) {
            $this->assertOverridePresent($overrideReason, $user, 'plan');
        }

        return [
            'term_number' => $currentTerm,
            'curriculum_requirement_id' => null,
            'override_reason' => $overrideReason,
        ];
    }

    private function assertOverridePresent(?string $overrideReason, User $user, string $context): void
    {
        if (! blank($overrideReason)) {
            return;
        }

        throw ValidationException::withMessages([
            'participants' => sprintf(
                '%s requiere motivo de excepcion para inscribirse fuera del %s.',
                $user->fullName(),
                $context,
            ),
        ]);
    }
}