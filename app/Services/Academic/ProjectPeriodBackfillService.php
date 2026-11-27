<?php

namespace App\Services\Academic;

use App\Models\AcademicPeriod;
use App\Models\ProjectPeriod;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

class ProjectPeriodBackfillService
{
    /**
     * @return array{linked: int, mappings: list<array{project_period_id: int, academic_period_id: int|null, overlap_days: int}>}
     */
    public function plan(): array
    {
        $periods = ProjectPeriod::query()
            ->whereNull('academic_period_id')
            ->orderBy('id')
            ->get();

        $mappings = [];
        $collisionKeys = [];

        foreach ($periods as $period) {
            $match = $this->bestAcademicPeriodMatch($period);
            $mappings[] = [
                'project_period_id' => $period->id,
                'academic_period_id' => $match['academic_period_id'],
                'overlap_days' => $match['overlap_days'],
            ];

            if ($match['academic_period_id'] === null) {
                continue;
            }

            $key = "{$period->project_type_id}:{$match['academic_period_id']}";
            if (isset($collisionKeys[$key])) {
                $collisionKeys[$key][] = $period->id;
            } else {
                $collisionKeys[$key] = [$period->id];
            }
        }

        $collisions = collect($collisionKeys)
            ->filter(fn (array $ids): bool => count($ids) > 1)
            ->all();

        return [
            'mappings' => $mappings,
            'collisions' => $collisions,
            'linked' => collect($mappings)->whereNotNull('academic_period_id')->count(),
        ];
    }

    /**
     * @return array{linked: int, collisions: array<string, list<int>>}
     */
    public function run(bool $dryRun = false): array
    {
        $plan = $this->plan();

        if ($plan['collisions'] !== []) {
            return [
                'linked' => 0,
                'collisions' => $plan['collisions'],
            ];
        }

        if ($dryRun) {
            return [
                'linked' => $plan['linked'],
                'collisions' => [],
            ];
        }

        foreach ($plan['mappings'] as $row) {
            if ($row['academic_period_id'] === null) {
                continue;
            }

            ProjectPeriod::query()
                ->whereKey($row['project_period_id'])
                ->update(['academic_period_id' => $row['academic_period_id']]);
        }

        return [
            'linked' => $plan['linked'],
            'collisions' => [],
        ];
    }

    /**
     * @return array{academic_period_id: int|null, overlap_days: int}
     */
    private function bestAcademicPeriodMatch(ProjectPeriod $period): array
    {
        $periodStart = $period->starts_at;
        $periodEnd = $period->ends_at;

        if ($periodStart === null || $periodEnd === null) {
            return ['academic_period_id' => null, 'overlap_days' => 0];
        }

        /** @var Collection<int, AcademicPeriod> $candidates */
        $candidates = AcademicPeriod::query()->get();

        $bestId = null;
        $bestOverlap = 0;

        foreach ($candidates as $academicPeriod) {
            $overlap = $this->overlapDays(
                $periodStart,
                $periodEnd,
                $academicPeriod->starts_at,
                $academicPeriod->ends_at,
            );

            if ($overlap > $bestOverlap) {
                $bestOverlap = $overlap;
                $bestId = $academicPeriod->id;
            }
        }

        return [
            'academic_period_id' => $bestOverlap > 0 ? $bestId : null,
            'overlap_days' => $bestOverlap,
        ];
    }

    private function overlapDays(CarbonInterface $aStart, CarbonInterface $aEnd, CarbonInterface $bStart, CarbonInterface $bEnd): int
    {
        $start = $aStart->greaterThan($bStart) ? $aStart : $bStart;
        $end = $aEnd->lessThan($bEnd) ? $aEnd : $bEnd;

        if ($start->greaterThan($end)) {
            return 0;
        }

        return (int) $start->diffInDays($end) + 1;
    }
}