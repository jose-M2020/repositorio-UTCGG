<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Repositories\RepositoryOriginResolver;
use App\Services\Repositories\RepositoryPeriodGuard;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

/** Academic users that can join a repository that doesn't exist yet (create page). */
class RepositoryCandidateController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::REPOSITORIES_CREATE)),
        ];
    }

    public function index(
        Request $request,
        RepositoryOriginResolver $originResolver,
        RepositoryPeriodGuard $periodGuard,
    ): JsonResponse {
        $filters = $request->validate([
            'query' => ['nullable', 'string', 'max:255'],
            'project_period_id' => ['nullable', 'integer'],
            'career' => ['nullable', 'string', 'max:80'],
            // Collaborators of a project with an open team: any career and term.
            'open_team' => ['nullable', 'boolean'],
            'lead_user_id' => ['nullable', 'integer'],
            'per_page' => ['nullable', 'integer', 'between:1,50'],
        ]);

        $actor = $request->user();
        $openTeam = $request->boolean('open_team');
        $scope = $actor->isAcademicUser() || $openTeam
            ? null
            : $originResolver->careerScope($actor);
        $periodId = filled($filters['project_period_id'] ?? null) ? (int) $filters['project_period_id'] : null;
        $leadId = $actor->isAcademicUser() ? $actor->id : ($filters['lead_user_id'] ?? null);
        $term = ! $openTeam && $periodId !== null && $leadId !== null
            ? $periodGuard->termOf($periodId, (int) $leadId)
            : null;
        $search = trim((string) ($filters['query'] ?? ''));

        $candidates = User::query()
            ->eligibleForTeam($scope, $periodId, $term)
            ->whereKeyNot(array_filter([$actor->id, $leadId]))
            ->when(
                filled($filters['career'] ?? null),
                fn ($query) => $query->whereRelation('studentProfile.career', 'code', $filters['career']),
            )
            ->when($search !== '', fn ($query) => $query->where(fn ($inner) => $inner
                ->where('first_name', 'like', "%{$search}%")
                ->orWhere('last_name', 'like', "%{$search}%")
                ->orWhere('second_last_name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->with('studentProfile.career:id,code,name')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->orderBy('id')
            ->paginate((int) ($filters['per_page'] ?? 20))
            ->through(fn (User $candidate): array => [
                'id' => $candidate->id,
                'first_name' => $candidate->first_name,
                'last_name' => $candidate->last_name,
                'second_last_name' => $candidate->second_last_name,
                'email' => $candidate->email,
                'career' => $candidate->studentProfile?->career?->code,
                'career_name' => $candidate->studentProfile?->career?->name,
                'generation' => $candidate->studentProfile?->generation,
            ]);

        return response()->json($candidates);
    }
}
