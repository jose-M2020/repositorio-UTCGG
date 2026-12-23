<?php

namespace App\Http\Controllers;

use App\Enums\AcademicStatus;
use App\Models\User;
use App\Services\Repositories\RepositoryOriginResolver;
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

    public function index(Request $request, RepositoryOriginResolver $originResolver): JsonResponse
    {
        $filters = $request->validate([
            'query' => ['nullable', 'string', 'max:255'],
            'project_period_id' => ['nullable', 'integer'],
            'career' => ['nullable', 'string', 'max:80'],
            'exclude' => ['nullable', 'integer'],
            'per_page' => ['nullable', 'integer', 'between:1,50'],
        ]);

        $actor = $request->user();
        $scope = $actor->isAcademicUser()
            ? null
            : $originResolver->careerScope($actor);
        $search = trim((string) ($filters['query'] ?? ''));

        $candidates = User::query()
            ->academicUsers()
            ->whereKeyNot(array_filter([$actor->id, $filters['exclude'] ?? null]))
            ->whereHas('studentProfile', fn ($profile) => $profile
                ->where('academic_status', AcademicStatus::Active->value)
                ->when($scope !== null, fn ($query) => $query->whereIn('career_id', $scope))
                ->when(
                    filled($filters['career'] ?? null),
                    fn ($query) => $query->whereHas('career', fn ($career) => $career->where('code', $filters['career'])),
                ))
            ->when(
                filled($filters['project_period_id'] ?? null),
                fn ($query) => $query->availableForPeriod((int) $filters['project_period_id']),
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
