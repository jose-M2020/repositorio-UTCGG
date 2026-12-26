<?php

namespace App\Services\Repositories;

use App\Enums\ProjectPeriodStatus;
use App\Models\AdvisorPeriodCapacity;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\User;
use App\Services\Advisors\AdvisorCapacityResolver;
use App\Support\Permissions;
use App\Support\UserRoles;

class RepositoryManageView
{
    public function __construct(
        private readonly AdvisorCapacityResolver $capacities,
    ) {}

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function decorate(Repository $repository, array $payload, ?User $user): array
    {
        $loads = $this->capacityByUserId($repository);

        $payload['can_assign_advisors'] = $user?->can(Permissions::ADVISORS_ASSIGN) === true
            && $repository->period?->status === ProjectPeriodStatus::Open;
        $payload['can_edit_academic'] = $user?->hasRole(UserRoles::ADMIN) === true;
        $payload['can_remove_responsible'] = $user !== null && RepositoryOriginResolver::canRemoveResponsible($user);
        $payload['has_open_team'] = $repository->hasOpenTeam();
        $payload['can_manage_team'] = $user !== null && $repository->teamCanBeManagedBy($user);
        $payload['max_co_advisors'] = (int) config('projects.max_co_advisors');

        if (is_array($payload['active_advisor'] ?? null)) {
            $payload['active_advisor'] = $this->withLoad($payload['active_advisor'], $loads);
        }

        $coAdvisors = $payload['active_co_advisors'] ?? [];
        $payload['active_co_advisors'] = array_map(
            fn (array $row): array => $this->withLoad($row, $loads),
            is_array($coAdvisors) ? $coAdvisors : [],
        );

        return $payload;
    }

    /**
     * @return array<int, array{load: int, capacity: int}>
     */
    private function capacityByUserId(Repository $repository): array
    {
        $period = $repository->period;

        if ($period === null) {
            return [];
        }

        $userIds = collect([
            $repository->activeAdvisor?->user_id,
            ...($repository->relationLoaded('activeCoAdvisors')
                ? $repository->activeCoAdvisors->pluck('user_id')->all()
                : []),
        ])->filter()->map(fn ($id): int => (int) $id)->unique()->values();

        if ($userIds->isEmpty()) {
            return [];
        }

        $capacityRows = AdvisorPeriodCapacity::query()
            ->where('project_period_id', $period->id)
            ->whereIn('user_id', $userIds)
            ->get()
            ->keyBy(fn (AdvisorPeriodCapacity $row): int => (int) $row->user_id);

        $loads = RepositoryAdvisor::query()
            ->where('project_period_id', $period->id)
            ->whereNull('released_at')
            ->whereIn('user_id', $userIds)
            ->selectRaw('user_id, COUNT(*) as load_count')
            ->groupBy('user_id')
            ->pluck('load_count', 'user_id');

        $map = [];

        foreach ($userIds as $userId) {
            $map[$userId] = [
                'load' => (int) ($loads[$userId] ?? $loads[(string) $userId] ?? 0),
                'capacity' => $this->capacities->effectiveCapacity($period, $capacityRows->get($userId)),
            ];
        }

        return $map;
    }

    /**
     * @param  array<string, mixed>  $advisor
     * @param  array<int, array{load: int, capacity: int}>  $loads
     * @return array<string, mixed>
     */
    private function withLoad(array $advisor, array $loads): array
    {
        $userId = (int) ($advisor['user_id'] ?? 0);
        $stats = $loads[$userId] ?? null;

        if ($stats === null) {
            return $advisor;
        }

        return [
            ...$advisor,
            'load' => $stats['load'],
            'capacity' => $stats['capacity'],
        ];
    }
}
