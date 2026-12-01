<?php

namespace App\Http\Controllers;

use App\Http\Requests\GenerateAcademicPeriodsRequest;
use App\Http\Requests\StoreAcademicPeriodRequest;
use App\Http\Requests\UpdateAcademicPeriodRequest;
use App\Models\AcademicPeriod;
use App\Services\Academic\AcademicPeriodService;
use App\Services\Academic\GenerateProjectPeriodsService;
use App\Support\Permissions;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;

class AcademicPeriodController extends Controller implements HasMiddleware
{
    public function __construct(
        private readonly AcademicPeriodService $academicPeriods,
    ) {}

    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::ACADEMIC_PERIODS_MANAGE)),
        ];
    }

    public function index(): Response
    {
        $periods = AcademicPeriod::query()
            ->ordered()
            ->paginate(24)
            ->through(fn (AcademicPeriod $period): array => $this->serialize($period));

        return Inertia::render('panel/academic-periods/index', [
            'academicPeriods' => $periods,
            'existingCodes' => AcademicPeriod::query()
                ->orderBy('sequence')
                ->pluck('code')
                ->values()
                ->all(),
        ]);
    }

    public function store(StoreAcademicPeriodRequest $request): RedirectResponse
    {
        $this->academicPeriods->create($request->validated());

        return redirect()
            ->route('academic_periods.index')
            ->with('status', 'Periodo escolar creado exitosamente.');
    }

    public function update(UpdateAcademicPeriodRequest $request, AcademicPeriod $academicPeriod): RedirectResponse
    {
        $this->academicPeriods->update($academicPeriod, $request->validated());

        return redirect()
            ->route('academic_periods.index')
            ->with('status', 'Periodo escolar actualizado exitosamente.');
    }

    public function markCurrent(AcademicPeriod $academicPeriod): RedirectResponse
    {
        $this->academicPeriods->markCurrent($academicPeriod);

        return redirect()
            ->route('academic_periods.index')
            ->with('status', 'Periodo escolar marcado como actual.');
    }

    public function generate(GenerateAcademicPeriodsRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $created = $this->academicPeriods->generate($validated['from'], $validated['to']);
        $count = count($created);

        $message = $count === 0
            ? 'No se crearon periodos nuevos; el rango ya existía.'
            : ($count === 1
                ? 'Se generó 1 periodo escolar.'
                : "Se generaron {$count} periodos escolares.");

        return redirect()
            ->route('academic_periods.index')
            ->with('status', $message);
    }

    public function destroy(AcademicPeriod $academicPeriod): RedirectResponse
    {
        $academicPeriod->delete();

        return redirect()
            ->route('academic_periods.index')
            ->with('status', 'Periodo escolar eliminado exitosamente.');
    }

    public function generateProjectPeriods(
        Request $request,
        AcademicPeriod $academicPeriod,
        GenerateProjectPeriodsService $generator,
    ): RedirectResponse {
        $careerIds = $request->has('career_ids')
            ? array_map('intval', (array) $request->input('career_ids'))
            : null;

        $result = $generator->generateForAcademicPeriod($academicPeriod, $request->user(), $careerIds);

        $created = count($result['created']);
        $message = $created === 0
            ? 'No se crearon temporadas nuevas.'
            : ($created === 1
                ? 'Se generó 1 temporada de proyecto en borrador.'
                : "Se generaron {$created} temporadas de proyecto en borrador.");

        return back()->with('status', $message);
    }

    /**
     * @return array<string, mixed>
     */
    private function serialize(AcademicPeriod $period): array
    {
        return [
            'id' => $period->id,
            'code' => $period->code,
            'name' => $period->name,
            'sequence' => $period->sequence,
            'starts_at' => $period->starts_at->toDateString(),
            'ends_at' => $period->ends_at->toDateString(),
            'status' => $period->status->value,
            'status_label' => $period->status->label(),
        ];
    }
}
