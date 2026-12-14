<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students on the last term of the TSU stage (term 6) — needs_decision in cohort advance.
 */
class NearGraduationSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2024-3';
        $entry = $this->periodByCode($entryCode)
            ?? $this->periodByCode('2025-1')
            ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('NearGraduationSeeder skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 2));
        $term = max(1, (int) ($scenario['term'] ?? 6));

        $careerIds = $this->careerIdsByCodes($careerCodes);

        foreach ($careerIds as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $this->createDemoRegisteredStudent(
                    'boundary',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 300,
                );
            }
        }
    }
}
