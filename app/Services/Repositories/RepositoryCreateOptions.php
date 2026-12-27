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
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\ValidationException;

/** What the create page offers: ready-made projects to academic users, fields to staff. */
class RepositoryCreateOptions
{
    public const MODE_ACADEMIC = 'academic';
    public const MODE_STAFF = 'staff';

    public function __construct(
        private readonly RepositoryOriginResolver $originResolver,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function forUser(User $user): array
    {
        return $user->isAcademicUser()
            ? ['mode' => self::MODE_ACADEMIC, ...$this->academicOptions($user)]
            : ['mode' => self::MODE_STAFF, ...$this->staffOptions($user)];
    }

    /** Whether to offer "Crear repositorio": academic users need an available project. */
    public function canCreate(User $user): bool
    {
        if (! $user->can(Permissions::REPOSITORIES_CREATE)) {
            return false;
        }

        if (! $user->isAcademicUser()) {
            return true;
        }

        return $user->studentProfile?->academic_status === AcademicStatus::Active
            && $this->openParticipations($user)
                ->whereDoesntHave('period.repositories.users', fn ($query) => $query->whereKey($user->id))
                ->exists();
    }

    /**
     * Current enrollments of the user in open project periods.
     *
     * @return Builder<ProjectPeriodParticipant>
     */
    private function openParticipations(User $user): Builder
    {
        return ProjectPeriodParticipant::query()
            ->where('user_id', $user->id)
            ->where('status', ParticipantStatus::Enrolled->value)
            ->whereHas('period', fn ($query) => $query->where('status', ProjectPeriodStatus::Open->value));
    }

    /**
     * @return array{projects: list<array<string, mixed>>, notices: list<string>}
     */
    private function academicOptions(User $user): array
    {
        $projects = [];
        $notices = [];

        $participations = $this->openParticipations($user)
            ->with(['period.projectType', 'period.academicPeriod'])
            ->get();

        if ($participations->isEmpty()) {
            $notices[] = 'No tienes una inscripción vigente a un periodo de proyecto. Si debes cursar uno, pide a tu dirección de carrera que te inscriba.';
        }

        foreach ($participations as $participation) {
            $period = $participation->period;

            if ($user->repositories()->where('project_period_id', $period->id)->exists()) {
                $notices[] = sprintf('Ya tienes un proyecto en %s.', $period->display_name);

                continue;
            }

            try {
                $origin = $this->originResolver->fromEnrollment($period, $user);
            } catch (ValidationException $exception) {
                $notices[] = $exception->validator->errors()->first();

                continue;
            }

            $projects[] = $this->presentProject($origin, $period);
        }

        return [
            'projects' => $projects,
            'notices' => array_values(array_unique($notices)),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function presentProject(RepositoryOrigin $origin, ProjectPeriod $period): array
    {
        $type = $period->projectType;
        $career = Career::query()->find($origin->careerId, ['id', 'code', 'name']);

        return [
            'key' => "period-{$period->id}",
            'project_type' => $type->code,
            'project_type_name' => $type->name,
            'has_open_team' => $type->has_open_team,
            'project_period_id' => $period->id,
            'period_name' => $period->academicPeriod?->name,
            'career' => $career?->code,
            'career_name' => $career?->name,
            'education_level_name' => EducationLevel::query()->whereKey($origin->educationLevelId)->value('name'),
            'generation' => $origin->generation,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function staffOptions(User $actor): array
    {
        $scope = $this->originResolver->careerScope($actor);

        return [
            'project_types' => ProjectType::query()
                ->active()
                ->ordered()
                ->get()
                ->map(fn (ProjectType $type): array => [
                    'code' => $type->code,
                    'name' => $type->name,
                    'requires_period' => $type->requires_academic_advisor,
                    'has_open_team' => $type->has_open_team,
                ])
                ->values()
                ->all(),
            'periods' => ProjectPeriod::query()
                ->open()
                ->with(['projectType:id,code,name', 'academicPeriod:id,name'])
                ->orderBy('id')
                ->get()
                ->map(fn (ProjectPeriod $period): array => [
                    'id' => $period->id,
                    'name' => $period->display_name,
                    'project_type' => $period->projectType?->code,
                ])
                ->values()
                ->all(),
            'careers' => Career::query()
                ->active()
                ->ordered()
                ->when($scope !== null, fn ($query) => $query->whereKey($scope))
                ->pluck('name', 'code')
                ->all(),
            'education_levels' => EducationLevel::optionsByCode(),
        ];
    }
}
