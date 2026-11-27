<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AuthorizeMember;
use App\Http\Requests\SyncRepositoryCareersRequest;
use App\Models\Repository;
use App\Models\RepositoryCareer;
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

    public function destroy(Repository $repository, RepositoryCareer $repositoryCareer): RedirectResponse
    {
        if ((int) $repositoryCareer->repository_id !== (int) $repository->id) {
            abort(404);
        }

        $repositoryCareer->delete();

        return back()->with('status', 'Carrera adicional removida.');
    }
}