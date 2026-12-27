<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * The next generation: admitted on term 1 of the September entry that follows
 * the reference period, so they start when the cohort advance reaches it.
 */
class FreshCohortSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 5));
        $entry = DemoCalendar::nextEntry();

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $this->createDemoRegisteredStudent(
                    'fresh',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    scenarioOffset: 100,
                );
            }
        }
    }
}
