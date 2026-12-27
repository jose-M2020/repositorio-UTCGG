<?php

namespace Database\Seeders\Demo\Academic;

use App\Services\Academic\AcademicPeriodService;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;
use Illuminate\Validation\ValidationException;

/**
 * Dev-only: consecutive academic periods from the entry of the oldest demo
 * generation to one year after the reference period, which is marked as the
 * current one (see DemoCalendar).
 */
class AcademicPeriodsSeeder extends Seeder
{
    private const LAST_PLAN_TERM = 12;

    public function run(AcademicPeriodService $service): void
    {
        try {
            $service->generate(
                DemoCalendar::firstCode(self::LAST_PLAN_TERM),
                DemoCalendar::shift(DemoCalendar::referenceCode(), 3),
            );
        } catch (ValidationException $exception) {
            foreach ($exception->errors() as $messages) {
                foreach ($messages as $message) {
                    $this->command?->warn($message);
                }
            }
        }

        $service->markCurrent(DemoCalendar::reference());
    }
}
