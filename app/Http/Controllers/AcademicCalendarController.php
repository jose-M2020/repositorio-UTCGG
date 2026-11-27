<?php

namespace App\Http\Controllers;

use App\Actions\Academic\EnsureCanAdvanceTerms;
use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Models\EducationLevel;
use App\Services\Academic\AcademicCalendarService;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;

class AcademicCalendarController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::ACADEMIC_CALENDAR_VIEW)),
        ];
    }

    public function index(Request $request, AcademicCalendarService $calendar): Response
    {
        $fromSequence = (int) $request->integer('from_sequence', 1);
        $toSequence = (int) $request->integer('to_sequence', $fromSequence + 11);
        $careerIds = $request->has('career_id')
            ? array_map('intval', (array) $request->input('career_id'))
            : null;
        $educationLevelId = $request->filled('education_level')
            ? (int) $request->input('education_level')
            : null;

        $data = $calendar->institutionalTimeline($fromSequence, $toSequence, $careerIds, $educationLevelId);

        return Inertia::render('panel/academic/calendar', [
            'calendar' => $data,
            'filters' => [
                'from_sequence' => $fromSequence,
                'to_sequence' => $toSequence,
                'career_ids' => $careerIds ?? [],
                'education_level_id' => $educationLevelId,
            ],
            'educationLevels' => EducationLevel::query()->active()->ordered()->get(['id', 'code', 'name'])
                ->map(fn (EducationLevel $level): array => [
                    'id' => $level->id,
                    'code' => $level->code,
                    'name' => $level->name,
                ]),
            'careers' => Career::query()->active()->orderBy('name')->get(['id', 'code', 'name']),
        ]);
    }

    public function institutionalTimeline(
        Request $request,
        AcademicCalendarService $calendar,
        EnsureCanAdvanceTerms $ensure,
    ): JsonResponse {
        $ensure->assertCanViewCalendar($request->user());

        $validated = $request->validate([
            'from_sequence' => ['required', 'integer', 'min:1'],
            'to_sequence' => ['required', 'integer', 'gte:from_sequence'],
            'career_id' => ['nullable', 'array'],
            'career_id.*' => ['integer', 'exists:careers,id'],
            'education_level' => ['nullable', 'integer', 'exists:education_levels,id'],
        ]);

        $data = $calendar->institutionalTimeline(
            (int) $validated['from_sequence'],
            (int) $validated['to_sequence'],
            isset($validated['career_id']) ? array_map('intval', $validated['career_id']) : null,
            isset($validated['education_level']) ? (int) $validated['education_level'] : null,
        );

        return response()->json($data);
    }

    public function careerCurriculumTimeline(
        Request $request,
        Career $career,
        AcademicCalendarService $calendar,
        EnsureCanAdvanceTerms $ensure,
    ): JsonResponse {
        $ensure->assertCanViewCalendar($request->user());

        $validated = $request->validate([
            'start_academic_period_id' => ['required', 'integer', 'exists:academic_periods,id'],
            'start_term' => ['required', 'integer', 'min:1'],
            'curriculum_id' => ['nullable', 'integer', 'exists:curricula,id'],
        ]);

        $startPeriod = AcademicPeriod::query()->findOrFail((int) $validated['start_academic_period_id']);

        $data = $calendar->careerCurriculumTimeline(
            $career,
            $startPeriod,
            (int) $validated['start_term'],
            isset($validated['curriculum_id']) ? (int) $validated['curriculum_id'] : null,
        );

        return response()->json($data);
    }
}
