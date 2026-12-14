<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students mid-plan with anchor.
 */
class MidProgressSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2025-1';
        $entry = $this->periodByCode($entryCode)
            ?? $this->periodByCode('2024-3')
            ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('MidProgressSeeder skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 3));
        $terms = is_array($scenario['terms'] ?? null) && $scenario['terms'] !== []
            ? array_values(array_map('intval', $scenario['terms']))
            : [3, 4];

        $careerIds = $this->careerIdsByCodes($careerCodes);

        foreach ($careerIds as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $term = max(1, $terms[($i - 1) % count($terms)]);

                $this->createDemoRegisteredStudent(
                    'mid',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 200,
                );
            }
        }
    }
}
