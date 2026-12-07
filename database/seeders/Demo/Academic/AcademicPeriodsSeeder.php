<?php

namespace Database\Seeders\Demo\Academic;

use App\Models\AcademicPeriod;
use App\Services\Academic\AcademicPeriodService;
use Illuminate\Database\Seeder;
use Illuminate\Validation\ValidationException;

/**
 * Dev-only: consecutive academic periods + mark one as current.
 */
class AcademicPeriodsSeeder extends Seeder
{
    public function run(AcademicPeriodService $service): void
    {
        try {
            $service->generate('2022-3', '2027-2');
        } catch (ValidationException $exception) {
            foreach ($exception->errors() as $messages) {
                foreach ($messages as $message) {
                    $this->command?->warn($message);
                }
            }
        }

        $current = AcademicPeriod::query()->where('code', '2026-3')->first()
            ?? AcademicPeriod::query()->orderByDesc('starts_at')->first();

        if ($current !== null) {
            $service->markCurrent($current);
        }
    }
}
