<?php

namespace App\Http\Controllers;

use App\Actions\Academic\EnsureCanAdvanceTerms;
use App\Http\Requests\CohortAdvanceRequest;
use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Services\Academic\AdvanceCohortTermService;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;

class CohortAdvanceController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('permission:'.Permissions::TERMS_ADVANCE.'|'.Permissions::TERMS_ADVANCE_ANY),
        ];
    }

    public function index(): Response
    {
        $periods = AcademicPeriod::query()
            ->ordered()
            ->get(['id', 'code', 'name', 'status', 'sequence'])
            ->map(fn (AcademicPeriod $period): array => [
                'id' => $period->id,
                'code' => $period->code,
                'name' => $period->name,
                'status' => $period->status->value,
                'sequence' => $period->sequence,
            ]);

        $careers = Career::query()
            ->active()
            ->orderBy('name')
            ->get(['id', 'code', 'name'])
            ->map(fn (Career $career): array => [
                'id' => $career->id,
                'code' => $career->code,
                'name' => $career->name,
            ]);

        return Inertia::render('panel/academic/cohort-advance', [
            'academicPeriods' => $periods,
            'careers' => $careers,
        ]);
    }

    public function store(
        CohortAdvanceRequest $request,
        EnsureCanAdvanceTerms $ensure,
        AdvanceCohortTermService $service,
    ): JsonResponse|RedirectResponse {
        $validated = $request->validated();
        $preview = $request->boolean('preview');

        $careerIds = $ensure->resolveCareerScope(
            $request->user(),
            isset($validated['career_ids']) ? array_map('intval', $validated['career_ids']) : null,
        );

        $payload = [
            'destination_academic_period_id' => (int) $validated['destination_academic_period_id'],
            'mode' => $validated['mode'],
            'career_ids' => $careerIds,
            'stage_boundary_decisions' => $validated['stage_boundary_decisions'] ?? [],
        ];

        $result = $service->run($request->user(), $payload, $preview);

        if ($request->expectsJson()) {
            return response()->json($result);
        }

        if ($preview) {
            return back()->with('cohortPreview', $result);
        }

        $message = $result['processed'] === 1
            ? 'Se procesó 1 alumno.'
            : "Se procesaron {$result['processed']} alumnos.";

        return back()->with('status', $message);
    }
}