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

        $repository->loadMissing('additionalCareers:id');

        $allowedCareerIds = collect([$repository->career_id])
            ->merge($repository->additionalCareers->pluck('id'))
            ->filter()
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->all();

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
}