<?php

namespace App\Services\Academic;

use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Models\Curriculum;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Models\StudentProfile;

final class AcademicCalendarService
{
    public function __construct(
        private readonly TermProjection $projection,
    ) {}

    /**
     * Institutional timeline: grid by academic period sequence and career.
     *
     * @param  list<int>|null  $careerIds
     * @return array{
     *     from_sequence: int,
     *     to_sequence: int,
     *     education_level_id: int|null,
     *     periods: list<array<string, mixed>>,
     *     careers: list<array<string, mixed>>,
     *     cells: list<array<string, mixed>>,
     *     students_without_anchor: int,
     * }
     */
    public function institutionalTimeline(
        int $fromSequence,
        int $toSequence,
        ?array $careerIds = null,
        ?int $educationLevelId = null,
    ): array {
        $periods = AcademicPeriod::query()
            ->whereBetween('sequence', [$fromSequence, $toSequence])
            ->ordered()
            ->get(['id', 'code', 'name', 'sequence']);

        $careerQuery = Career::query()->active()->orderBy('name');

        if ($careerIds !== null && $careerIds !== []) {
            $careerQuery->whereIn('id', $careerIds);
        }

        $careers = $careerQuery->get(['id', 'code', 'name']);

        $studentQuery = StudentProfile::query()->whereNotNull('curriculum_id');
        if ($careerIds !== null && $careerIds !== []) {
            $studentQuery->whereIn('career_id', $careerIds);
        }

        if ($educationLevelId !== null) {
            $studentQuery->where('education_level_id', $educationLevelId);
        }

        $withoutAnchor = $this->projection->countStudentsWithoutAnchor($studentQuery);

        $cells = [];
        $types = ProjectType::query()
            ->active()
            ->where('requires_term', true)
            ->where('code', '!=', 'special_project')
            ->ordered()
            ->get(['id', 'code', 'name']);

        foreach ($periods as $period) {
            foreach ($careers as $career) {
                $items = [];

                foreach ($types as $type) {
                    $eligible = $this->projection->eligibleStudentsForProjectPeriod(
                        $period,
                        $type,
                        [$career->id],
                    );

                    if ($eligible->isEmpty()) {
                        continue;
                    }

                    $items[] = [
                        'project_type_code' => $type->code,
                        'project_type_name' => $type->name,
                        'expected_students' => $eligible->count(),
                        'confirmed_students' => $eligible->where('confirmed', true)->count(),
                    ];
                }

                $cells[] = [
                    'academic_period_id' => $period->id,
                    'academic_period_code' => $period->code,
                    'sequence' => $period->sequence,
                    'career_id' => $career->id,
                    'career_code' => $career->code,
                    'items' => $items,
                ];
            }
        }

        return [
            'from_sequence' => $fromSequence,
            'to_sequence' => $toSequence,
            'education_level_id' => $educationLevelId,
            'periods' => $periods->map(fn (AcademicPeriod $p): array => [
                'id' => $p->id,
                'code' => $p->code,
                'name' => $p->name,
                'sequence' => $p->sequence,
            ])->values()->all(),
            'careers' => $careers->map(fn (Career $c): array => [
                'id' => $c->id,
                'code' => $c->code,
                'name' => $c->name,
            ])->values()->all(),
            'cells' => $cells,
            'students_without_anchor' => $withoutAnchor,
        ];
    }

    /**
     * Career curriculum timeline projected from an academic-period anchor.
     *
     * @return array<string, mixed>
     */
    public function careerCurriculumTimeline(
        Career $career,
        AcademicPeriod $startPeriod,
        int $startTerm,
        ?int $curriculumId = null,
    ): array {
        $curriculum = $curriculumId !== null
            ? Curriculum::query()->whereKey($curriculumId)->where('career_id', $career->id)->firstOrFail()
            : Curriculum::query()
                ->active()
                ->where('career_id', $career->id)
                ->orderByDesc('applies_from')
                ->first();

        if ($curriculum === null) {
            return [
                'career' => ['id' => $career->id, 'code' => $career->code, 'name' => $career->name],
                'curriculum' => null,
                'terms' => [],
            ];
        }

        $curriculum->load(['stages.educationLevel', 'requirements.projectType']);

        $terms = [];
        $sequence = $startPeriod->sequence;
        $totalTerms = (int) $curriculum->stages->sum('total_terms');

        for ($term = $startTerm; $term <= $totalTerms; $term++) {
            $period = AcademicPeriod::query()->where('sequence', $sequence)->first();
            $stage = $curriculum->stages->first(
                fn ($s) => $s->containsTerm($term),
            );

            $requirements = $curriculum->requirements
                ->where('term_number', $term)
                ->map(fn ($req): array => [
                    'project_type_code' => $req->projectType?->code,
                    'project_type_name' => $req->projectType?->name,
                    'is_mandatory' => $req->is_mandatory,
                ])->values()->all();

            $terms[] = [
                'term_number' => $term,
                'sequence' => $sequence,
                'academic_period_id' => $period?->id,
                'academic_period_code' => $period?->code,
                'academic_period_name' => $period?->name,
                'education_level_code' => $stage?->educationLevel?->code,
                'education_level_name' => $stage?->educationLevel?->name,
                'requirements' => $requirements,
            ];

            $sequence++;
        }

        return [
            'career' => ['id' => $career->id, 'code' => $career->code, 'name' => $career->name],
            'curriculum' => [
                'id' => $curriculum->id,
                'name' => $curriculum->name,
                'total_terms' => $curriculum->total_terms,
            ],
            'start_academic_period_id' => $startPeriod->id,
            'start_term' => $startTerm,
            'terms' => $terms,
            'education_levels' => EducationLevel::query()->active()->ordered()->get(['id', 'code', 'name'])
                ->map(fn (EducationLevel $level): array => [
                    'id' => $level->id,
                    'code' => $level->code,
                    'name' => $level->name,
                ])->values()->all(),
        ];
    }
}