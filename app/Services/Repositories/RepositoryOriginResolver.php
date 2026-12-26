<?php

namespace App\Services\Repositories;

use App\Enums\AcademicStatus;
use App\Enums\ParticipantStatus;
use App\Enums\ProjectPeriodStatus;
use App\Models\Career;
use App\Models\EducationLevel;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\ProjectType;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\UserRoles;
use Illuminate\Validation\ValidationException;

/**
 * Decides where the academic data of a new repository comes from: the
 * lead's enrollment, the lead's profile or, only without a lead,
 * the fields filled in by staff (REP-R23 to REP-R25).
 */
class RepositoryOriginResolver
{
    /** Error key for problems the academic user can't fix from a form field. */
    public const PROJECT_ERROR = 'project';

    public function __construct(
        private readonly RepositoryPlanSnapshotService $planSnapshotService,
    ) {}

    /** Academic users can't remove the staff member responsible for the project (REP-R28). */
    public static function canRemoveResponsible(User $actor): bool
    {
        return ! $actor->isAcademicUser();
    }

    /**
     * Careers the staff user can create for; null means any.
     *
     * @return list<int>|null
     */
    public function careerScope(User $actor): ?array
    {
        if (UserRoles::canSelectCareer($actor)) {
            return null;
        }

        $careerIds = $actor->activeCareerAssignments()
            ->pluck('career_id')
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();

        return $careerIds === [] ? null : $careerIds;
    }

    /**
     * @param  array{project_period_id?: int|string|null, project_type?: string|null, lead_user_id?: int|string|null, career?: string|null, academic_degree?: string|null}  $input
     */
    public function resolve(User $actor, array $input): RepositoryOrigin
    {
        $lead = $this->leadFor($actor, $input['lead_user_id'] ?? null);
        $errorKey = $actor->isAcademicUser() ? self::PROJECT_ERROR : 'lead_user_id';

        if (filled($input['project_period_id'] ?? null)) {
            if ($lead === null) {
                $this->fail('lead_user_id', 'Selecciona al alumno inscrito en el periodo.');
            }

            $period = ProjectPeriod::query()->findOrFail((int) $input['project_period_id']);

            return $this->fromEnrollment($period, $lead, $errorKey);
        }

        $type = $this->typeWithoutPeriod((string) ($input['project_type'] ?? ''));

        if ($actor->isAcademicUser()) {
            $this->fail(self::PROJECT_ERROR, sprintf(
                '%s solo lo puede crear un docente o director. Pide que lo registre contigo como alumno titular.',
                $type->name,
            ));
        }

        return $lead !== null
            ? $this->fromProfile($type, $lead, $errorKey)
            : $this->fromManualFields($type, $actor, $input);
    }

    public function fromEnrollment(
        ProjectPeriod $period,
        User $lead,
        string $errorKey = self::PROJECT_ERROR,
    ): RepositoryOrigin {
        if ($period->status !== ProjectPeriodStatus::Open) {
            $this->fail('project_period_id', 'El periodo de proyecto no está abierto.');
        }

        $profile = $this->activeProfile($lead, $errorKey);

        $participant = ProjectPeriodParticipant::query()
            ->where('project_period_id', $period->id)
            ->where('user_id', $lead->id)
            ->where('status', ParticipantStatus::Enrolled->value)
            ->first();

        if ($participant === null) {
            $this->fail($errorKey, sprintf('%s no tiene una inscripción vigente en este periodo.', $lead->fullName()));
        }

        if ((int) $participant->career_id !== (int) $profile->career_id) {
            $this->fail($errorKey, sprintf(
                '%s cambió de carrera después de inscribirse. Pide que actualicen la inscripción al periodo.',
                $lead->fullName(),
            ));
        }

        return new RepositoryOrigin(
            projectTypeId: (int) $period->project_type_id,
            careerId: (int) $participant->career_id,
            educationLevelId: $this->planSnapshotService->educationLevelId($participant, $profile),
            generation: $this->generation($profile),
            projectPeriodId: (int) $period->id,
            curriculumRequirementId: $participant->curriculum_requirement_id,
            termNumber: $participant->term_number,
            lead: $lead,
        );
    }

    public function fromProfile(
        ProjectType $type,
        User $lead,
        string $errorKey = self::PROJECT_ERROR,
    ): RepositoryOrigin {
        $profile = $this->activeProfile($lead, $errorKey);

        return new RepositoryOrigin(
            projectTypeId: (int) $type->id,
            careerId: (int) $profile->career_id,
            educationLevelId: $profile->education_level_id,
            generation: $this->generation($profile),
            lead: $lead,
        );
    }

    /**
     * @param  array{career?: string|null, academic_degree?: string|null}  $input
     */
    private function fromManualFields(ProjectType $type, User $actor, array $input): RepositoryOrigin
    {
        $careerId = Career::query()
            ->active()
            ->where('code', (string) ($input['career'] ?? ''))
            ->value('id');

        if ($careerId === null) {
            $this->fail('career', 'Selecciona la carrera del proyecto.');
        }

        $scope = $this->careerScope($actor);

        if ($scope !== null && ! in_array((int) $careerId, $scope, true)) {
            $this->fail('career', 'Solo puedes crear proyectos de tus carreras.');
        }

        $levelId = filled($input['academic_degree'] ?? null)
            ? EducationLevel::query()->where('code', (string) $input['academic_degree'])->value('id')
            : null;

        return new RepositoryOrigin(
            projectTypeId: (int) $type->id,
            careerId: (int) $careerId,
            educationLevelId: $levelId === null ? null : (int) $levelId,
            generation: null,
        );
    }

    private function leadFor(User $actor, int|string|null $leadUserId): ?User
    {
        if ($actor->isAcademicUser()) {
            return $actor;
        }

        if (blank($leadUserId)) {
            return null;
        }

        $lead = User::query()
            ->academicUsers()
            ->with('studentProfile')
            ->find((int) $leadUserId);

        if ($lead === null) {
            $this->fail('lead_user_id', 'Selecciona un alumno válido.');
        }

        $scope = $this->careerScope($actor);

        if ($scope !== null && ! in_array((int) $lead->studentProfile?->career_id, $scope, true)) {
            $this->fail('lead_user_id', 'Solo puedes elegir alumnos de tus carreras.');
        }

        return $lead;
    }

    private function typeWithoutPeriod(string $code): ProjectType
    {
        $type = ProjectType::query()->active()->where('code', $code)->first();

        if ($type === null) {
            $this->fail('project_type', 'Selecciona el tipo de proyecto.');
        }

        if ($type->requires_academic_advisor) {
            $this->fail('project_period_id', 'Este tipo de proyecto necesita un periodo de proyecto abierto.');
        }

        return $type;
    }

    private function activeProfile(User $lead, string $errorKey): StudentProfile
    {
        $profile = $lead->studentProfile;

        if ($profile === null) {
            $this->fail($errorKey, sprintf('%s no tiene perfil de alumno.', $lead->fullName()));
        }

        if ($profile->academic_status !== AcademicStatus::Active) {
            $this->fail($errorKey, sprintf(
                '%s no está activo académicamente (%s).',
                $lead->fullName(),
                $profile->academic_status->label(),
            ));
        }

        return $profile;
    }

    private function generation(StudentProfile $profile): ?string
    {
        return filled($profile->generation) ? $profile->generation : null;
    }

    private function fail(string $key, string $message): never
    {
        throw ValidationException::withMessages([$key => $message]);
    }
}
