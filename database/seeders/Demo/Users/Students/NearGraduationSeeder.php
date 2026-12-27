<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Active students of the generation on the last TSU term (6) in the reference
 * period: needs_decision in the next cohort advance. Some of them did the
 * closed Integradora of the historic period on term 3.
 */
class NearGraduationSeeder extends Seeder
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
        $count = max(0, (int) ($scenario['student_count'] ?? 2));
        $delayed = max(0, (int) ($scenario['delayed'] ?? 0));
        $entry = DemoCalendar::entryFor(max(1, (int) ($scenario['term'] ?? 6)));

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            for ($i = 1; $i <= $count + $delayed; $i++) {
                $this->createDemoRegisteredStudent(
                    'boundary',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    scenarioOffset: 300,
                    delayed: $i > $count,
                );
            }
        }
    }
}
