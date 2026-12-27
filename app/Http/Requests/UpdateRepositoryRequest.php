<?php

namespace App\Http\Requests;

use App\Enums\ProjectPeriodStatus;
use App\Http\Requests\Concerns\RequiresCoverToPublish;
use App\Http\Requests\Concerns\ValidatesRepositoryOrganization;
use App\Models\Career;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Services\Repositories\RepositoryMemberCareerGuard;
use App\Services\Repositories\RepositoryPeriodGuard;
use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\RequiredIf;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Validator;

class UpdateRepositoryRequest extends FormRequest
{
    use RequiresCoverToPublish;
    use ValidatesRepositoryOrganization;

    private const ACADEMIC_FIELDS = [
        'project_type',
        'academic_degree',
        'career',
        'generation',
        'project_period_id',
    ];

    public function authorize(): bool
    {
        return $this->user()?->can(Permissions::REPOSITORIES_EDIT) ?? false;
    }

    /**
     * Partial update: settings sections send only their own fields, so every
     * field is validated (and later saved) only when it is present.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'project_type' => [
                'sometimes',
                'required',
                'string',
                'max:80',
                Rule::exists('project_types', 'code')->where(fn ($query) => $query->where('is_active', true)),
            ],
            'academic_degree' => [
                'sometimes',
                'nullable',
                $this->requiredWithPeriod(),
                'string',
                'max:80',
                Rule::exists('education_levels', 'code')->where(fn ($query) => $query->where('is_active', true)),
            ],
            'keywords' => ['sometimes', 'required', 'string', 'max:255'],
            'visibility' => ['sometimes', 'required', Rule::in(['public', 'private'])],
            'career' => [
                'sometimes',
                'required',
                'string',
                'max:80',
                Rule::exists('careers', 'code')->where(fn ($query) => $query->where('is_active', true)),
            ],
            'project_period_id' => ['sometimes', 'nullable', 'integer', 'exists:project_periods,id'],
            'generation' => ['sometimes', 'nullable', $this->requiredWithPeriod(), 'string', 'max:255'],
            // Advisors/company are managed via dedicated attach endpoints.
            ...$this->organizationRules(requireBusinessAdvisor: false),
        ];
    }

    /** Only projects tied to a period always have a level and a generation (REP-R25). */
    private function requiredWithPeriod(): RequiredIf
    {
        return Rule::requiredIf(function (): bool {
            /** @var Repository $repository */
            $repository = $this->route('repository');

            return (bool) $this->targetType($repository)?->requires_academic_advisor;
        });
    }

    /** Project type the repository will have after the update. */
    private function targetType(Repository $repository): ?ProjectType
    {
        return $this->has('project_type')
            ? ProjectType::query()->where('code', $this->string('project_type')->toString())->first()
            : $repository->projectType;
    }

    /** REP-R29: the academic data is copied at creation; only an admin corrects it. */
    private function ensureAdminEditsAcademicData(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($this->user()?->hasRole(UserRoles::ADMIN)) {
                return;
            }

            foreach (self::ACADEMIC_FIELDS as $field) {
                if ($this->has($field)) {
                    $validator->errors()->add($field, 'Solo el administrador puede cambiar la ficha académica.');
                }
            }
        });
    }

    public function withValidator(Validator $validator): void
    {
        $this->ensureAdminEditsAcademicData($validator);
        $this->afterOrganizationValidation($validator, enforceRequiredAdvisor: false);
        $this->ensureCoverBeforePublishing($validator);
        $this->ensureMainCareerKeepsTeam($validator);

        $validator->after(function (Validator $validator): void {
            // The period/type rules only apply when one of the two is sent.
            if (! $this->has('project_type') && ! $this->has('project_period_id')) {
                return;
            }

            /** @var Repository $repository */
            $repository = $this->route('repository');
            $projectType = $this->targetType($repository);
            $typeChanges = $projectType !== null && (int) $projectType->id !== (int) $repository->project_type_id;

            $periodId = $this->has('project_period_id')
                ? $this->input('project_period_id')
                : $repository->project_period_id;
            $hasActiveAdvisor = $repository->activeAdvisor()->exists();

            if (
                $hasActiveAdvisor
                && $repository->project_period_id !== null
                && (int) $periodId !== (int) $repository->project_period_id
            ) {
                $validator->errors()->add(
                    'project_period_id',
                    'No puedes cambiar el periodo mientras el repositorio tenga un asesor activo.',
                );

                return;
            }

            if (! $typeChanges && $repository->project_period_id === null && blank($periodId)) {
                return;
            }

            if ($typeChanges) {
                $this->ensureTeamFitsCareers($validator, $repository, $projectType);
            }

            if (! $projectType?->requires_academic_advisor) {
                return;
            }

            if (blank($periodId)) {
                $validator->errors()->add(
                    'project_period_id',
                    'Debes seleccionar un periodo abierto para este tipo de proyecto.',
                );

                return;
            }

            $period = ProjectPeriod::query()->find($periodId);
            if (
                $period === null
                || (int) $period->project_type_id !== (int) $projectType->id
                || (
                    $period->status !== ProjectPeriodStatus::Open
                    && (int) $period->id !== (int) $repository->project_period_id
                )
            ) {
                $validator->errors()->add(
                    'project_period_id',
                    'El periodo debe corresponder al tipo de proyecto y estar abierto (o ser el actual).',
                );

                return;
            }

            $this->ensureTeamFitsPeriod($validator, $repository, $period, $projectType);
        });
    }

    /** REP-R34: leaving an open team, every academic member needs an allowed career. */
    private function ensureTeamFitsCareers(Validator $validator, Repository $repository, ProjectType $targetType): void
    {
        // A new main career is already checked in ensureMainCareerKeepsTeam.
        if (! $repository->hasOpenTeam() || $targetType->has_open_team || $this->changesCareer($repository)) {
            return;
        }

        $outside = app(RepositoryMemberCareerGuard::class)
            ->membersOutside($repository, $repository->memberCareerIds());

        if ($outside !== []) {
            $validator->errors()->add('project_type', sprintf(
                'Hay alumnos de otra carrera en el equipo: %s. Agrega su carrera como adicional o quítalos primero.',
                implode(', ', $outside),
            ));
        }
    }

    /**
     * REP-R34: in another period, the academic members need an enrollment, no
     * other project and, unless the team is open, the same term.
     */
    private function ensureTeamFitsPeriod(
        Validator $validator,
        Repository $repository,
        ProjectPeriod $period,
        ProjectType $targetType,
    ): void {
        if ((int) $period->id === (int) $repository->project_period_id) {
            return;
        }

        $memberIds = $repository->users()
            ->academicUsers()
            ->pluck('users.id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        if ($memberIds === []) {
            return;
        }

        $periodGuard = app(RepositoryPeriodGuard::class);
        $leadId = in_array((int) $repository->lead_user_id, $memberIds, true)
            ? (int) $repository->lead_user_id
            : $memberIds[0];

        try {
            $periodGuard->assertAvailable(
                (int) $period->id,
                $memberIds,
                'project_period_id',
                $targetType->has_open_team ? null : $periodGuard->termOf((int) $period->id, $leadId),
            );
        } catch (ValidationException $exception) {
            $validator->errors()->merge($exception->errors());
        }
    }

    private function changesCareer(Repository $repository): bool
    {
        return $this->has('career')
            && $this->string('career')->toString() !== $repository->career?->code;
    }

    /**
     * REP-R21: the new main career can't be one of the additional careers,
     * and every student member must still belong to an allowed career.
     */
    private function ensureMainCareerKeepsTeam(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! $this->has('career') || $validator->errors()->has('career')) {
                return;
            }

            /** @var Repository $repository */
            $repository = $this->route('repository');
            $careerId = Career::query()
                ->where('code', $this->string('career')->toString())
                ->value('id');

            if ($careerId === null || (int) $careerId === (int) $repository->career_id) {
                return;
            }

            $repository->loadMissing('additionalCareers:id');
            $additionalIds = $repository->additionalCareers
                ->pluck('id')
                ->map(fn ($id): int => (int) $id)
                ->all();

            if (in_array((int) $careerId, $additionalIds, true)) {
                $validator->errors()->add(
                    'career',
                    'Esa carrera ya es adicional. Quítala de Carreras adicionales antes de hacerla principal.',
                );

                return;
            }

            $guard = app(RepositoryMemberCareerGuard::class);
            $problems = [];

            // An open team has no career rule (REP-R31).
            $outside = $this->targetType($repository)?->has_open_team
                ? []
                : $guard->membersOutside($repository, [(int) $careerId, ...$additionalIds]);
            if ($outside !== []) {
                $problems[] = sprintf(
                    'Con esta carrera quedarían fuera del equipo: %s. Agrega su carrera como adicional o quítalos del equipo primero.',
                    implode(', ', $outside),
                );
            }

            $advisors = $guard->advisorsOutside($repository, (int) $careerId);
            if ($advisors !== []) {
                $problems[] = sprintf(
                    'Asesoría académica que no pertenece a esa carrera: %s. Reasígnala o libérala primero.',
                    implode(', ', $advisors),
                );
            }

            if ($problems !== []) {
                $validator->errors()->add('career', implode(' ', $problems));
            }
        });
    }
}
