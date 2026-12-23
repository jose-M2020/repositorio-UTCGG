<?php

namespace App\Services\Repositories;

use App\Enums\ParticipantStatus;
use App\Models\ProjectPeriodParticipant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** One project per academic user and period, always with a current enrollment (REP-R26). */
class RepositoryPeriodGuard
{
    /**
     * Call it inside a transaction: the rows it reads stay locked so two
     * requests can't add the same academic user twice.
     *
     * @param  list<int>  $userIds
     */
    public function assertAvailable(int $periodId, array $userIds, string $errorKey): void
    {
        if ($userIds === []) {
            return;
        }

        $enrolledIds = ProjectPeriodParticipant::query()
            ->where('project_period_id', $periodId)
            ->where('status', ParticipantStatus::Enrolled->value)
            ->whereIn('user_id', $userIds)
            ->lockForUpdate()
            ->pluck('user_id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        $this->failFor(
            array_values(array_diff($userIds, $enrolledIds)),
            $errorKey,
            'Sin inscripción vigente en el periodo del proyecto: %s.',
        );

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
