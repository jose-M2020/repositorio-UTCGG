<?php

namespace App\Services\Repositories;

use App\Enums\AcademicStatus;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class RepositoryMemberCareerGuard
{
    /**
     * Active academic users (REP-R20) of an allowed career, or of any career
     * when the project has an open team (REP-R31).
     *
     * @param  list<int>  $userIds
     */
    public function assertEligibleMembers(Repository $repository, array $userIds, string $errorKey = 'user_ids'): void
    {
        if ($userIds === []) {
            return;
        }

        $users = User::query()
            ->whereIn('id', $userIds)
            ->with('studentProfile:id,user_id,career_id,academic_status')
            ->get();

        $inactive = $users->reject(fn (User $user): bool => $user->isAcademicUser()
            && $user->studentProfile?->academic_status === AcademicStatus::Active);

        if ($inactive->isNotEmpty() || $users->count() !== count(array_unique($userIds))) {
            throw ValidationException::withMessages([
                $errorKey => trim(sprintf(
                    'Solo puedes agregar alumnos activos como colaboradores. %s',
                    $inactive->map(fn (User $user): string => $user->fullName())->implode(', '),
                )),
            ]);
        }

        $allowedCareerIds = $repository->teamCareerIds();

        if ($allowedCareerIds === null) {
            return;
        }

        foreach ($users as $user) {
            $memberCareerId = $user->studentProfile?->career_id;
            if ($memberCareerId === null) {
                throw ValidationException::withMessages([
                    $errorKey => sprintf('%s no tiene carrera en su perfil.', $user->fullName()),
                ]);
            }

            if (! in_array((int) $memberCareerId, $allowedCareerIds, true)) {
                throw ValidationException::withMessages([
                    $errorKey => sprintf(
                        '%s pertenece a una carrera no autorizada en este repositorio. Agrega la carrera en ajustes.',
                        $user->fullName(),
                    ),
                ]);
            }
        }
    }

    /**
     * Names of current student members whose career would fall outside
     * $allowedCareerIds, e.g. before changing the main career (REP-R21)
     * or removing an additional career (REP-R22).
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

    /**
     * Names of active academic advisors (primary and co-advisors) without a
     * current assignment to $careerId (REP-R21, ADV-R6). History is ignored.
     *
     * @return list<string>
     */
    public function advisorsOutside(Repository $repository, int $careerId): array
    {
        return User::query()
            ->whereIn('id', RepositoryAdvisor::query()
                ->active()
                ->where('repository_id', $repository->id)
                ->select('user_id'))
            ->whereDoesntHave('careerAssignments', fn ($query) => $query
                ->active()
                ->where('career_id', $careerId))
            ->get()
            ->map(fn (User $user): string => $user->fullName())
            ->values()
            ->all();
    }
}
