<?php

namespace App\Services\Repositories;

use App\Enums\AcademicStatus;
use App\Models\Repository;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Creates a repository with its team; nothing is saved if a rule fails (REP-R27). */
class RepositoryCreator
{
    public function __construct(
        private readonly RepositoryOriginResolver $originResolver,
        private readonly RepositoryPeriodGuard $periodGuard,
        private readonly RepositoryMemberCareerGuard $careerGuard,
    ) {}

    /**
     * @param  array{title: string, slug: string, description: string, keywords: string}  $attributes
     * @param  array{project_period_id?: int|string|null, project_type?: string|null, lead_user_id?: int|string|null, career?: string|null, academic_degree?: string|null}  $originInput
     * @param  list<int>  $collaboratorIds
     */
    public function create(User $actor, array $attributes, array $originInput, array $collaboratorIds): Repository
    {
        return DB::transaction(function () use ($actor, $attributes, $originInput, $collaboratorIds): Repository {
            $origin = $this->originResolver->resolve($actor, $originInput);
            $leadId = $origin->lead?->id;
            $collaboratorIds = array_values(array_unique(array_diff(
                $collaboratorIds,
                array_filter([$leadId, $actor->id]),
            )));

            $this->assertActiveCollaborators($collaboratorIds);

            if ($origin->projectPeriodId !== null) {
                $leadKey = $actor->isAcademicUser()
                    ? RepositoryOriginResolver::PROJECT_ERROR
                    : 'lead_user_id';
                $this->periodGuard->assertAvailable($origin->projectPeriodId, [(int) $leadId], $leadKey);
                $this->periodGuard->assertAvailable($origin->projectPeriodId, $collaboratorIds, 'member_ids');
            }

            $repository = Repository::query()->create([
                ...$attributes,
                ...$origin->attributes(),
                'is_public' => false,
                'created_by' => $actor->fullName(),
            ]);

            $this->careerGuard->assertEligibleMembers($repository, $collaboratorIds, 'member_ids');

            $repository->users()->attach(array_values(array_unique(array_filter([
                $actor->id,
                $leadId,
                ...$collaboratorIds,
            ]))));

            return $repository;
        });
    }

    /**
     * @param  list<int>  $userIds
     */
    private function assertActiveCollaborators(array $userIds): void
    {
        if ($userIds === []) {
            return;
        }

        $activeCount = User::query()
            ->academicUsers()
            ->whereIn('id', $userIds)
            ->whereHas('studentProfile', fn ($query) => $query
                ->where('academic_status', AcademicStatus::Active->value))
            ->count();

        if ($activeCount !== count($userIds)) {
            throw ValidationException::withMessages([
                'member_ids' => 'Solo puedes agregar alumnos activos como colaboradores.',
            ]);
        }
    }
}
