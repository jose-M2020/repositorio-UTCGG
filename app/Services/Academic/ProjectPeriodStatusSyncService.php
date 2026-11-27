<?php

namespace App\Services\Academic;

use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use Illuminate\Support\Carbon;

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
            ->whereNotNull('enrollment_opens_at')
            ->whereNotNull('enrollment_closes_at')
            ->each(function (ProjectPeriod $period) use ($today, &$opened, &$closed): void {
                if ($period->status === ProjectPeriodStatus::Draft
                    && $today->greaterThanOrEqualTo($period->enrollment_opens_at)) {
                    $period->update(['status' => ProjectPeriodStatus::Open->value]);
                    $opened++;
                }

                if ($period->status === ProjectPeriodStatus::Open
                    && $today->greaterThan($period->enrollment_closes_at)) {
                    $period->update(['status' => ProjectPeriodStatus::Closed->value]);
                    $closed++;
                }
            });

        return ['opened' => $opened, 'closed' => $closed];
    }
}