<?php

namespace App\Services\Academic;

use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use Illuminate\Support\Carbon;

/** Opens a period with its enrollment window and closes it when the period ends (PER-R12). */
class ProjectPeriodStatusSyncService
{
    /**
     * @return array{opened: int, closed: int}
     */
    public function sync(?Carbon $today = null): array
    {
        $today = ($today ?? today())->startOfDay();
        $opened = 0;
        $closed = 0;

        ProjectPeriod::query()
            ->with('academicPeriod')
            ->whereIn('status', [ProjectPeriodStatus::Draft->value, ProjectPeriodStatus::Open->value])
            ->each(function (ProjectPeriod $period) use ($today, &$opened, &$closed): void {
                $hasEnded = $period->effective_ends_at !== null
                    && $today->greaterThan($period->effective_ends_at);

                if ($period->status === ProjectPeriodStatus::Draft
                    && ! $hasEnded
                    && $period->enrollment_opens_at !== null
                    && $today->greaterThanOrEqualTo($period->enrollment_opens_at)) {
                    $period->update(['status' => ProjectPeriodStatus::Open->value]);
                    $opened++;
                }

                if ($period->status === ProjectPeriodStatus::Open && $hasEnded) {
                    $period->update(['status' => ProjectPeriodStatus::Closed->value]);
                    $closed++;
                }
            });

        return ['opened' => $opened, 'closed' => $closed];
    }
}