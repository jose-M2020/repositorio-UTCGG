<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AuthorizeMember;
use App\Http\Requests\StoreRepositoryMemberRequest;
use App\Models\Repository;
use App\Models\User;
use App\Services\Repositories\RepositoryMemberCareerGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;

class RepositoryMemberController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            AuthorizeMember::class,
        ];
    }

    public function store(
        StoreRepositoryMemberRequest $request,
        Repository $repository,
        RepositoryMemberCareerGuard $memberCareerGuard,
    ): RedirectResponse {
        $userIds = array_map('intval', $request->input('user_ids', []));
        $memberCareerGuard->assertEligibleMembers($repository, $userIds);
        $repository->users()->syncWithoutDetaching($userIds);

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Miembros agregados.');
    }

    public function destroy(Repository $repository, User $user): RedirectResponse
    {
        $repository->users()->detach($user->id);

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Miembro removido.');
    }
}
