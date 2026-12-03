<?php

namespace App\Http\Controllers;

use App\Http\Requests\EnrollPeriodParticipantsRequest;
use App\Http\Requests\PreviewPeriodParticipantsRequest;
use App\Models\ProjectPeriod;
use App\Models\User;
use App\Services\Advisors\PeriodEnrollmentService;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ProjectPeriodParticipantController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::PROJECT_PERIODS_EDIT)),
        ];
    }

    public function preview(
        PreviewPeriodParticipantsRequest $request,
        ProjectPeriod $projectPeriod,
        PeriodEnrollmentService $enrollmentService,
    ): JsonResponse {
        $paginator = $enrollmentService->preview($projectPeriod, $request->validated());

        $data = collect($paginator->items())
            ->map(function (User $user) use ($projectPeriod, $enrollmentService): array {
                return [
                    'id' => $user->id,
                    'name' => $user->fullName(),
                    'email' => $user->email,
                    'career' => $user->studentProfile?->career?->name,
                    'career_id' => $user->studentProfile?->career_id,
                    'current_term' => $user->studentProfile?->current_term,
                    'generation' => $user->studentProfile?->generation,
                    'plan_aligned' => $enrollmentService->isPlanAligned($projectPeriod, $user),
                ];
            })
            ->values()
            ->all();

        return response()->json([
            'data' => $data,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function store(
        EnrollPeriodParticipantsRequest $request,
        ProjectPeriod $projectPeriod,
        PeriodEnrollmentService $enrollmentService,
    ): RedirectResponse {
        $userIds = array_map('intval', $request->validated('user_ids'));
        $overrideReasons = collect($request->validated('override_reasons', []))
            ->mapWithKeys(fn ($reason, $key): array => [(int) $key => $reason])
            ->all();

        if ($request->filled('override_reason')) {
            $sharedReason = $request->string('override_reason')->toString();
            foreach ($userIds as $userId) {
                if (! array_key_exists($userId, $overrideReasons) || blank($overrideReasons[$userId])) {
                    $overrideReasons[$userId] = $sharedReason;
                }
            }
        }

        $enrollmentService->enrollMany($projectPeriod, $userIds, $overrideReasons);

        return back()->with(
            'status',
            count($userIds) === 1
                ? 'Alumno inscrito al periodo.'
                : sprintf('%d alumnos inscritos al periodo.', count($userIds)),
        );
    }
}
