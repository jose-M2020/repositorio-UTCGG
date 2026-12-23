<?php

namespace App\Http\Controllers;

use App\Http\Middleware\AuthorizeMember;
use App\Http\Requests\StoreRepositoryMemberRequest;
use App\Models\Repository;
use App\Models\User;
use App\Services\Repositories\RepositoryMemberCareerGuard;
use App\Services\Repositories\RepositoryOriginResolver;
use App\Services\Repositories\RepositoryPeriodGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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
        RepositoryPeriodGuard $periodGuard,
    ): RedirectResponse {
        $userIds = array_map('intval', $request->input('user_ids', []));

        DB::transaction(function () use ($repository, $userIds, $memberCareerGuard, $periodGuard): void {
            $memberCareerGuard->assertEligibleMembers($repository, $userIds);

            if ($repository->project_period_id !== null) {
                $currentIds = $repository->users()->pluck('users.id')->map(fn ($id): int => (int) $id)->all();
                $periodGuard->assertAvailable(
                    (int) $repository->project_period_id,
                    array_values(array_diff($userIds, $currentIds)),
                    'user_ids',
                );
            }

            $repository->users()->syncWithoutDetaching($userIds);
        });

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Miembros agregados.');
    }

    public function destroy(Request $request, Repository $repository, User $user): RedirectResponse
    {
        if (
            ! $user->isAcademicUser()
            && ! RepositoryOriginResolver::canRemoveResponsible($request->user())
        ) {
            throw ValidationException::withMessages([
                'remove_member' => 'Un alumno no puede quitar a la persona responsable del proyecto.',
            ]);
        }

        $repository->users()->detach($user->id);

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Miembro removido.');
    }
}
