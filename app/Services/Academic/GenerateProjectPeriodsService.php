<?php

namespace App\Services\Academic;

use App\Enums\ProjectPeriodStatus;
use App\Models\AcademicPeriod;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\User;

final class GenerateProjectPeriodsService
{
    public function __construct(
        private readonly TermProjection $projection,
    ) {}

    /**
     * @return array{
     *     created: list<int>,
     *     skipped: list<int>,
     *     existing: list<int>,
     * }
     */
    public function generateForAcademicPeriod(
        AcademicPeriod $academicPeriod,
        ?User $actor = null,
        ?array $careerIds = null,
    ): array {
        $created = [];
        $skipped = [];
        $existing = [];

        $types = ProjectType::query()
            ->active()
            ->where('requires_term', true)
            ->where('code', '!=', 'special_project')
            ->get();

        foreach ($types as $type) {
            $expected = $this->projection->eligibleStudentsForProjectPeriod(
                $academicPeriod,
                $type,
                $careerIds,
            )->count();

            if ($expected < 1) {
                $skipped[] = $type->id;

                continue;
            }

            $period = ProjectPeriod::query()->firstOrCreate(
                [
                    'academic_period_id' => $academicPeriod->id,
                    'project_type_id' => $type->id,
                ],
                [
                    'status' => ProjectPeriodStatus::Draft,
                    'created_by' => $actor?->id,
                ],
            );

            if ($period->wasRecentlyCreated) {
                $created[] = $period->id;
            } else {
                $existing[] = $period->id;
            }
        }

        return [
            'created' => $created,
            'skipped' => $skipped,
            'existing' => $existing,
        ];
    }
}