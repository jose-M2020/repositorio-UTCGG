<?php

namespace App\Services\Repositories;

use App\Models\Repository;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class RepositoryMemberCareerGuard
{
    /**
     * @param  list<int>  $userIds
     */
    public function assertEligibleMembers(Repository $repository, array $userIds): void
    {
        if ($userIds === []) {
            return;
        }

        $allowedCareerIds = $repository->memberCareerIds();

        $users = User::query()
            ->whereIn('id', $userIds)
            ->with('studentProfile:id,user_id,career_id')
            ->get();

        foreach ($users as $user) {
            $memberCareerId = $user->studentProfile?->career_id;
            if ($memberCareerId === null) {
                throw ValidationException::withMessages([
                    'user_ids' => sprintf('%s no tiene carrera en su perfil.', $user->fullName()),
                ]);
            }

            if (! in_array((int) $memberCareerId, $allowedCareerIds, true)) {
                throw ValidationException::withMessages([
                    'user_ids' => sprintf(
                        '%s pertenece a una carrera no autorizada en este repositorio. Agrega la carrera en ajustes.',
                        $user->fullName(),
                    ),
                ]);
            }
        }
    }

    /**
     * Names of current student members whose career would fall outside
     * $allowedCareerIds, e.g. before changing the main career (REP-R21).
     *
     * @param  list<int>  $allowedCareerIds
     * @return list<string>
     */
    public function membersOutside(Repository $repository, array $allowedCareerIds): array
    {
        return $repository->users()
            ->whereHas('studentProfile', fn ($query) => $query
                ->whereNotNull('career_id')
                ->whereNotIn('career_id', $allowedCareerIds))
            ->get()
            ->map(fn (User $user): string => $user->fullName())
            ->values()
            ->all();
    }
}
