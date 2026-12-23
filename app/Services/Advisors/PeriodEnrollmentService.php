<?php

namespace App\Services\Advisors;

use App\Enums\AcademicStatus;
use App\Enums\ParticipantStatus;
use App\Enums\ProjectPeriodStatus;
use App\Enums\UserType;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\User;
use App\Services\Academic\PlanEnrollmentResolver;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PeriodEnrollmentService
{
    public function __construct(
        private readonly PlanEnrollmentResolver $planEnrollmentResolver,
    ) {}

    /**
     * @param  list<int>  $userIds
     * @param  array<int, string|null>  $overrideReasonsByUserId
     * @return Collection<int, ProjectPeriodParticipant>
     */
    public function enrollMany(
        ProjectPeriod $period,
        array $userIds,
        array $overrideReasonsByUserId = [],
    ): Collection {
        if ($period->status === ProjectPeriodStatus::Closed) {
            throw ValidationException::withMessages([
                'participants' => 'No se pueden inscribir alumnos en un periodo cerrado.',
            ]);
        }

        if ($period->enrollment_closes_at !== null && today()->greaterThan($period->enrollment_closes_at)) {
            throw ValidationException::withMessages([
                'participants' => sprintf(
                    'La inscripción a este periodo cerró el %s. Para agregar más alumnos, cambia la fecha de cierre.',
                    $period->enrollment_closes_at->format('d/m/Y'),
                ),
            ]);
        }

        $period->loadMissing('projectType:id,requires_term');

        $users = User::query()
            ->whereIn('id', $userIds)
            ->where('user_type', UserType::Academic->value)
            ->with('studentProfile')
            ->get()
            ->keyBy('id');

        return DB::transaction(function () use ($period, $userIds, $users, $overrideReasonsByUserId): Collection {
            $created = collect();

            foreach ($userIds as $userId) {
                $user = $users->get($userId);
                if ($user === null) {
                    throw ValidationException::withMessages([
                        'participants' => "El usuario {$userId} no es un alumno valido.",
                    ]);
                }

                $careerId = $user->studentProfile?->career_id;
                if ($careerId === null) {
                    throw ValidationException::withMessages([
                        'participants' => sprintf('%s no tiene carrera en su perfil.', $user->fullName()),
                    ]);
                }

                $this->assertNotEnrolledInOtherOpenPeriod($period, $user);

                $planFields = $this->planEnrollmentResolver->resolve(
                    $period,
                    $user,
                    $overrideReasonsByUserId[$user->id] ?? null,
                );

                $participant = ProjectPeriodParticipant::query()->updateOrCreate(
                    [
                        'project_period_id' => $period->id,
                        'user_id' => $user->id,
                    ],
                    [
                        'career_id' => $careerId,
                        'status' => ParticipantStatus::Enrolled->value,
                        'term_number' => $planFields['term_number'],
                        'curriculum_requirement_id' => $planFields['curriculum_requirement_id'],
                        'override_reason' => $planFields['override_reason'],
                    ],
                );

                $created->push($participant);
            }

            return $created;
        });
    }

    /**
     * Preview candidates for bulk enrollment.
     *
     * @param  array{
     *     career_id?: int|null,
     *     current_term?: int|null,
     *     generation?: string|null,
     *     plan_aligned?: bool|null,
     *     q?: string|null,
     *     page?: int|null,
     *     per_page?: int|null
     * }  $filters
     * @return LengthAwarePaginator<int, User>
     */
    public function preview(ProjectPeriod $period, array $filters): LengthAwarePaginator
    {
        $period->loadMissing('projectType:id');

        $planAligned = (bool) ($filters['plan_aligned'] ?? false);
        $search = trim((string) ($filters['q'] ?? ''));
        $perPage = (int) ($filters['per_page'] ?? 25);
        $page = (int) ($filters['page'] ?? 1);

        $query = User::query()
            ->where('user_type', UserType::Academic->value)
            ->whereHas('studentProfile', function (Builder $profile) use ($filters, $period, $planAligned): void {
                $profile->where('academic_status', AcademicStatus::Active->value);

                if (! empty($filters['career_id'])) {
                    $profile->where('career_id', (int) $filters['career_id']);
                }

                if (! empty($filters['current_term'])) {
                    $profile->where('current_term', (int) $filters['current_term']);
                }

                if (! empty($filters['generation'])) {
                    $profile->where('generation', (string) $filters['generation']);
                }

                if ($planAligned) {
                    $profile
                        ->whereNotNull('curriculum_id')
                        ->whereNotNull('current_term')
                        ->whereExists(function ($sub) use ($period): void {
                            $sub->selectRaw('1')
                                ->from('curriculum_requirements')
                                ->whereColumn(
                                    'curriculum_requirements.curriculum_id',
                                    'student_profiles.curriculum_id',
                                )
                                ->where(
                                    'curriculum_requirements.project_type_id',
                                    $period->project_type_id,
                                )
                                ->whereColumn(
                                    'curriculum_requirements.term_number',
                                    'student_profiles.current_term',
                                );
                        });
                }
            })
            ->whereDoesntHave('periodParticipations', function (Builder $participation) use ($period): void {
                $participation
                    ->where('project_period_id', $period->id)
                    ->where('status', ParticipantStatus::Enrolled->value);
            })
            ->when($search !== '', function (Builder $builder) use ($search): void {
                $builder->where(function (Builder $inner) use ($search): void {
                    $inner->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('second_last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->with(['studentProfile.career', 'studentProfile.curriculum.requirements' => function ($requirements) use ($period): void {
                $requirements->where('project_type_id', $period->project_type_id);
            }])
            ->orderBy('last_name')
            ->orderBy('first_name');

        return $query->paginate(
            perPage: max(1, min(100, $perPage)),
            page: max(1, $page),
        );
    }

    public function isPlanAligned(ProjectPeriod $period, User $user): bool
    {
        $profile = $user->studentProfile;

        if ($profile === null || $profile->curriculum_id === null || $profile->current_term === null) {
            return false;
        }

        $requirements = $profile->relationLoaded('curriculum')
            ? $profile->curriculum?->requirements
            : null;

        if ($requirements !== null) {
            return $requirements->contains(
                fn ($requirement): bool => (int) $requirement->project_type_id === (int) $period->project_type_id
                    && (int) $requirement->term_number === (int) $profile->current_term,
            );
        }

        return $profile->curriculum()
            ->whereHas('requirements', function (Builder $query) use ($period, $profile): void {
                $query
                    ->where('project_type_id', $period->project_type_id)
                    ->where('term_number', $profile->current_term);
            })
            ->exists();
    }

    private function assertNotEnrolledInOtherOpenPeriod(ProjectPeriod $period, User $user): void
    {
        $exists = ProjectPeriodParticipant::query()
            ->where('user_id', $user->id)
            ->where('status', ParticipantStatus::Enrolled->value)
            ->where('project_period_id', '!=', $period->id)
            ->whereHas('period', function ($query) use ($period): void {
                $query
                    ->where('project_type_id', $period->project_type_id)
                    ->where('status', ProjectPeriodStatus::Open->value);
            })
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'participants' => sprintf(
                    '%s ya esta inscrito en otro periodo abierto del mismo tipo de proyecto.',
                    $user->fullName(),
                ),
            ]);
        }
    }
}
