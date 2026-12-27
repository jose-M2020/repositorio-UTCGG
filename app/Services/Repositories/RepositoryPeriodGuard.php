<?php

namespace App\Services\Repositories;

use App\Enums\ParticipantStatus;
use App\Models\ProjectPeriodParticipant;
use App\Models\Repository;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * One project per academic user and period, always with a current enrollment
 * (REP-R26) and on the same term as the rest of the team (REP-R33).
 */
class RepositoryPeriodGuard
{
    /**
     * Call it inside a transaction: the rows it reads stay locked so two
     * requests can't add the same academic user twice.
     *
     * @param  list<int>  $userIds
     */
    public function assertAvailable(int $periodId, array $userIds, string $errorKey, ?int $term = null): void
    {
        if ($userIds === []) {
            return;
        }

        $terms = ProjectPeriodParticipant::query()
            ->where('project_period_id', $periodId)
            ->where('status', ParticipantStatus::Enrolled->value)
            ->whereIn('user_id', $userIds)
            ->lockForUpdate()
            ->pluck('term_number', 'user_id');

        $this->failFor(
            array_values(array_diff($userIds, $terms->keys()->all())),
            $errorKey,
            'Sin inscripción vigente en el periodo del proyecto: %s.',
        );

        if ($term !== null) {
            $this->failFor(
                $terms->reject(fn ($userTerm): bool => (int) $userTerm === $term)->keys()->all(),
                $errorKey,
                "No están en el cuatrimestre {$term}, el del proyecto: %s.",
            );
        }

        $busyIds = DB::table('repository_user')
            ->join('repositories', 'repositories.id', '=', 'repository_user.repository_id')
            ->where('repositories.project_period_id', $periodId)
            ->whereIn('repository_user.user_id', $userIds)
            ->lockForUpdate()
            ->pluck('repository_user.user_id')
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();

        $this->failFor($busyIds, $errorKey, 'Ya tiene un proyecto en este periodo: %s.');
    }

    /** Term in which the user enrolled in the period. */
    public function termOf(int $periodId, int $userId): ?int
    {
        return $this->firstTerm($periodId, [$userId]);
    }

    /**
     * Term of the team in its period: the lead's, or any other member's.
     * Null when the project has no period or accepts any term (open team).
     */
    public function teamTerm(Repository $repository): ?int
    {
        if ($repository->project_period_id === null || $repository->hasOpenTeam()) {
            return null;
        }

        $periodId = (int) $repository->project_period_id;

        return ($repository->lead_user_id !== null ? $this->termOf($periodId, (int) $repository->lead_user_id) : null)
            ?? $this->firstTerm($periodId, $repository->users()->pluck('users.id')->all())
            ?? $repository->term_number;
    }

    /**
     * @param  list<int>  $userIds
     */
    private function firstTerm(int $periodId, array $userIds): ?int
    {
        $term = ProjectPeriodParticipant::query()
            ->where('project_period_id', $periodId)
            ->whereIn('user_id', $userIds)
            ->whereNotNull('term_number')
            ->orderBy('id')
            ->value('term_number');

        return $term === null ? null : (int) $term;
    }

    /**
     * @param  list<int>  $userIds
     */
    private function failFor(array $userIds, string $errorKey, string $message): void
    {
        if ($userIds === []) {
            return;
        }

        $names = User::query()
            ->whereIn('id', $userIds)
            ->get()
            ->map(fn (User $user): string => $user->fullName())
            ->implode(', ');

        throw ValidationException::withMessages([$errorKey => sprintf($message, $names)]);
    }
}
