<?php

namespace App\Services\Academic;

use App\Enums\AcademicPeriodStatus;
use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use Illuminate\Support\Carbon;

final class CohortStatusOverviewService
{
    /**
     * Build a granular snapshot of active students' current anchors vs today's academic period.
     *
     * @param  list<int>|null  $careerIds  null = all careers
     * @return array{
     *     today: string,
     *     reference_period: array{
     *         id: int,
     *         code: string,
     *         name: string,
     *         sequence: int,
     *         status: string,
     *         matched_by: string
     *     }|null,
     *     without_anchor_total: int,
     *     buckets: list<array{
     *         career_id: int|null,
     *         career_code: string|null,
     *         career_name: string|null,
     *         entry_period_id: int|null,
     *         entry_period_code: string|null,
     *         entry_period_name: string|null,
     *         entry_sequence: int|null,
     *         generation: string|null,
     *         anchor_period_id: int|null,
     *         anchor_period_code: string|null,
     *         anchor_period_name: string|null,
     *         anchor_sequence: int|null,
     *         current_term: int|null,
     *         student_count: int
     *     }>
     * }
     */
    public function summarize(?array $careerIds = null, ?Carbon $today = null): array
    {
        $date = ($today ?? Carbon::today())->toDateString();
        $referencePeriod = $this->resolveReferencePeriod($date);

        $base = StudentProfile::query()->where('student_profiles.academic_status', AcademicStatus::Active);

        if (is_array($careerIds)) {
            $base->whereIn(
                'student_profiles.career_id',
                $careerIds === [] ? [0] : $careerIds,
            );
        }

        $withoutAnchorTotal = (clone $base)
            ->where(function ($query): void {
                $query->whereNull('student_profiles.term_academic_period_id')
                    ->orWhereNull('student_profiles.current_term');
            })
            ->count();

        $rows = (clone $base)
            ->leftJoin('careers', 'careers.id', '=', 'student_profiles.career_id')
            ->leftJoin('academic_periods as entry_periods', 'entry_periods.id', '=', 'student_profiles.entry_academic_period_id')
            ->leftJoin('academic_periods as anchor_periods', 'anchor_periods.id', '=', 'student_profiles.term_academic_period_id')
            ->selectRaw(
                'student_profiles.career_id,
                careers.code as career_code,
                careers.name as career_name,
                student_profiles.entry_academic_period_id as entry_period_id,
                entry_periods.code as entry_period_code,
                entry_periods.name as entry_period_name,
                entry_periods.sequence as entry_sequence,
                MAX(student_profiles.generation) as generation,
                student_profiles.term_academic_period_id as anchor_period_id,
                anchor_periods.code as anchor_period_code,
                anchor_periods.name as anchor_period_name,
                anchor_periods.sequence as anchor_sequence,
                student_profiles.current_term,
                COUNT(*) as student_count',
            )
            ->groupBy([
                'student_profiles.career_id',
                'careers.code',
                'careers.name',
                'student_profiles.entry_academic_period_id',
                'entry_periods.code',
                'entry_periods.name',
                'entry_periods.sequence',
                'student_profiles.term_academic_period_id',
                'anchor_periods.code',
                'anchor_periods.name',
                'anchor_periods.sequence',
                'student_profiles.current_term',
            ])
            ->orderBy('careers.name')
            ->orderBy('entry_periods.sequence')
            ->orderBy('anchor_periods.sequence')
            ->orderBy('student_profiles.current_term')
            ->get();

        $buckets = $rows->map(fn ($row): array => [
            'career_id' => $row->career_id !== null ? (int) $row->career_id : null,
            'career_code' => $row->career_code,
            'career_name' => $row->career_name,
            'entry_period_id' => $row->entry_period_id !== null ? (int) $row->entry_period_id : null,
            'entry_period_code' => $row->entry_period_code,
            'entry_period_name' => $row->entry_period_name,
            'entry_sequence' => $row->entry_sequence !== null ? (int) $row->entry_sequence : null,
            'generation' => is_string($row->generation) && $row->generation !== '' ? $row->generation : null,
            'anchor_period_id' => $row->anchor_period_id !== null ? (int) $row->anchor_period_id : null,
            'anchor_period_code' => $row->anchor_period_code,
            'anchor_period_name' => $row->anchor_period_name,
            'anchor_sequence' => $row->anchor_sequence !== null ? (int) $row->anchor_sequence : null,
            'current_term' => $row->current_term !== null ? (int) $row->current_term : null,
            'student_count' => (int) $row->student_count,
        ])->values()->all();

        return [
            'today' => $date,
            'reference_period' => $referencePeriod,
            'without_anchor_total' => $withoutAnchorTotal,
            'buckets' => $buckets,
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     code: string,
     *     name: string,
     *     sequence: int,
     *     status: string,
     *     matched_by: string
     * }|null
     */
    private function resolveReferencePeriod(string $date): ?array
    {
        $byDate = AcademicPeriod::query()
            ->whereDate('starts_at', '<=', $date)
            ->whereDate('ends_at', '>=', $date)
            ->ordered()
            ->first(['id', 'code', 'name', 'sequence', 'status']);

        if ($byDate !== null) {
            return [
                'id' => $byDate->id,
                'code' => $byDate->code,
                'name' => $byDate->name,
                'sequence' => $byDate->sequence,
                'status' => $byDate->status->value,
                'matched_by' => 'today',
            ];
        }

        $byStatus = AcademicPeriod::query()
            ->where('status', AcademicPeriodStatus::Current)
            ->ordered()
            ->first(['id', 'code', 'name', 'sequence', 'status']);

        if ($byStatus === null) {
            return null;
        }

        return [
            'id' => $byStatus->id,
            'code' => $byStatus->code,
            'name' => $byStatus->name,
            'sequence' => $byStatus->sequence,
            'status' => $byStatus->status->value,
            'matched_by' => 'current_status',
        ];
    }
}
