<?php

namespace App\Http\Controllers;

use App\Actions\Academic\EnsureCanAdvanceTerms;
use App\Http\Requests\CohortAdvanceRequest;
use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Services\Academic\AdvanceCohortTermService;
use App\Services\Academic\CohortStatusOverviewService;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
            new Middleware(
                'permission:'.Permissions::TERMS_ADVANCE.'|'.Permissions::TERMS_ADVANCE_ANY.'|'.Permissions::TERMS_IMPORT,
                only: ['index', 'run'],
            ),
            new Middleware(
                'permission:'.Permissions::TERMS_ADVANCE.'|'.Permissions::TERMS_ADVANCE_ANY,
                only: ['store'],
            ),
        ];
    }

    public function index(
        Request $request,
        CohortStatusOverviewService $overviewService,
    ): Response {
        $user = $request->user();
        $canAdvance = $user !== null && (
            $user->can(Permissions::TERMS_ADVANCE)
            || $user->can(Permissions::TERMS_ADVANCE_ANY)
        );
        $canImport = $user !== null && $user->can(Permissions::TERMS_IMPORT);

        $careerScope = $user !== null && $user->can(Permissions::TERMS_ADVANCE_ANY)
            ? null
            : ($user?->managedCareerIds()->all() ?? []);

        return Inertia::render('panel/academic/cohort-advance', [
            'overview' => $overviewService->summarize($careerScope),
            'canAdvance' => $canAdvance,
            'canImport' => $canImport,
        ]);
    }

    public function run(Request $request): Response
    {
        $user = $request->user();
        $canAdvance = $user !== null && (
            $user->can(Permissions::TERMS_ADVANCE)
            || $user->can(Permissions::TERMS_ADVANCE_ANY)
        );
        $canImport = $user !== null && $user->can(Permissions::TERMS_IMPORT);

        $periods = [];
        $careers = [];
        $entryGenerations = [];
        $minAnchorSequence = null;

        if ($canAdvance) {
            $periods = AcademicPeriod::query()
                ->ordered()
                ->get(['id', 'code', 'name', 'status', 'sequence'])
                ->map(fn (AcademicPeriod $period): array => [
                    'id' => $period->id,
                    'code' => $period->code,
                    'name' => $period->name,
                    'status' => $period->status->value,
                    'sequence' => $period->sequence,
                ])
                ->all();

            $careerScope = $user->can(Permissions::TERMS_ADVANCE_ANY)
                ? null
                : $user->managedCareerIds()->all();

            $careersQuery = Career::query()->active()->orderBy('name');
            if (is_array($careerScope)) {
                $careersQuery->whereIn('id', $careerScope === [] ? [0] : $careerScope);
            }

            $careers = $careersQuery
                ->get(['id', 'code', 'name'])
                ->map(fn (Career $career): array => [
                    'id' => $career->id,
                    'code' => $career->code,
                    'name' => $career->name,
                ])
                ->all();

            $advanceService = app(AdvanceCohortTermService::class);
            $entryGenerations = $advanceService->listEntryGenerationOptions($careerScope);
            $minAnchorSequence = $advanceService->resolveMinAnchorSequence($careerScope);
        }

        $requestedTab = $request->query('tab');
        $initialTab = $requestedTab === 'import' && $canImport
            ? 'import'
            : ($canAdvance ? 'cohort' : 'import');

        $initialCareerIds = $this->parseIntList($request->query('career_id'));
        $initialEntryPeriodIds = $this->parseIntList($request->query('entry_period_id'));

        return Inertia::render('panel/academic/cohort-advance-run', [
            'academicPeriods' => $periods,
            'careers' => $careers,
            'entryGenerations' => $entryGenerations,
            'minAnchorSequence' => $minAnchorSequence,
            'canAdvance' => $canAdvance,
            'canImport' => $canImport,
            'initialTab' => $initialTab,
            'initialCareerIds' => $initialCareerIds,
            'initialEntryPeriodIds' => $initialEntryPeriodIds,
        ]);
    }

    public function store(
        CohortAdvanceRequest $request,
        EnsureCanAdvanceTerms $ensure,
        AdvanceCohortTermService $service,
    ): JsonResponse|RedirectResponse {
        $preview = $request->boolean('preview');
        $payload = $request->cohortPayload();

        $payload['career_ids'] = $ensure->resolveCareerScope(
            $request->user(),
            $payload['career_ids'],
        );

        $result = $service->run($request->user(), $payload, $preview);

        if ($request->expectsJson()) {
            return response()->json($result);
        }

        if ($preview) {
            return back()->with('cohortPreview', $result);
        }

        $message = sprintf(
            'Avance aplicado: %d actualizados, %d omitidos.',
            $result['processed'],
            $result['skipped'],
        );

        return back()
            ->with('cohortResult', $result)
            ->with('status', $message);
    }

    /**
     * @return list<int>
     */
    private function parseIntList(mixed $raw): array
    {
        if (is_array($raw)) {
            $values = $raw;
        } elseif (is_string($raw) && $raw !== '') {
            $values = explode(',', $raw);
        } elseif (is_int($raw)) {
            $values = [$raw];
        } else {
            return [];
        }

        return array_values(array_unique(array_filter(
            array_map('intval', $values),
            fn (int $id): bool => $id > 0,
        )));
    }
}
