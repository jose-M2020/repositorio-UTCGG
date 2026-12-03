<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpsertAdvisorCapacityRequest;
use App\Models\AdvisorPeriodCapacity;
use App\Models\ProjectPeriod;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Validation\ValidationException;

class AdvisorCapacityController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::ADVISORS_CAPACITY_MANAGE)),
        ];
    }

    public function upsert(
        UpsertAdvisorCapacityRequest $request,
        ProjectPeriod $projectPeriod,
    ): RedirectResponse {
        $validated = $request->validated();
        $advisorId = (int) $validated['user_id'];

        /** @var User $actor */
        $actor = $request->user();
        $this->ensureAdvisorWithinCareerScope($actor, $advisorId);

        AdvisorPeriodCapacity::query()->updateOrCreate(
            [
                'project_period_id' => $projectPeriod->id,
                'user_id' => $advisorId,
            ],
            [
                'max_projects' => $validated['max_projects'] ?? null,
                'is_available' => (bool) $validated['is_available'],
                'notes' => isset($validated['notes']) ? trim((string) $validated['notes']) : null,
            ],
        );

        return back()->with('status', 'Capacidad de asesor actualizada.');
    }

    private function ensureAdvisorWithinCareerScope(User $actor, int $advisorId): void
    {
        if ($actor->can(Permissions::USERS_CAREER_ANY)) {
            return;
        }

        $managedCareerIds = $actor->managedCareerIds()->all();

        $inScope = User::query()
            ->whereKey($advisorId)
            ->whereHas(
                'careerAssignments',
                fn ($query) => $query->whereIn('career_id', $managedCareerIds),
            )
            ->exists();

        if (! $inScope) {
            throw ValidationException::withMessages([
                'user_id' => 'Solo puedes ajustar capacidad de asesores de tus carreras.',
            ]);
        }
    }
}
