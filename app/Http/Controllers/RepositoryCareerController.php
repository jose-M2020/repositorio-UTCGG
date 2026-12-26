<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AuthorizeMember;
use App\Http\Requests\SyncRepositoryCareersRequest;
use App\Models\Repository;
use App\Models\RepositoryCareer;
use App\Services\Repositories\RepositoryMemberCareerGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class RepositoryCareerController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            AuthorizeMember::class,
        ];
    }

    public function store(SyncRepositoryCareersRequest $request, Repository $repository): RedirectResponse
    {
        $careerId = (int) $request->validated('career_id');

        RepositoryCareer::query()->firstOrCreate([
            'repository_id' => $repository->id,
            'career_id' => $careerId,
        ]);

        return back()->with('status', 'Carrera adicional agregada.');
    }

    public function destroy(
        Repository $repository,
        RepositoryCareer $repositoryCareer,
        RepositoryMemberCareerGuard $guard,
    ): RedirectResponse {
        if ((int) $repositoryCareer->repository_id !== (int) $repository->id) {
            abort(404);
        }

        // REP-R22: removing a career must not leave students outside the team rules.
        $remaining = array_values(array_diff(
            $repository->memberCareerIds(),
            [(int) $repositoryCareer->career_id],
        ));
        $outside = $repository->hasOpenTeam() ? [] : $guard->membersOutside($repository, $remaining);

        if ($outside !== []) {
            return back()->withErrors(['remove_career' => sprintf(
                'No puedes quitar esta carrera: %s quedaría(n) fuera del equipo. Quítalos del equipo primero.',
                implode(', ', $outside),
            )]);
        }

        $repositoryCareer->delete();

        return back()->with('status', 'Carrera adicional removida.');
    }
}