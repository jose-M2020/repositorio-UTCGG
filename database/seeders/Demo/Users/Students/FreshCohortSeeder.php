<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students at term 1 with anchor — ready for cohort advance.
 */
class FreshCohortSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2026-3';
        $entry = $this->periodByCode($entryCode) ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('FreshCohortSeeder skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 5));
        $term = max(1, (int) ($scenario['term'] ?? 1));
        $includeDefaultAccount = (bool) ($scenario['include_default_account'] ?? true);

        $careerIds = $this->careerIdsByCodes($careerCodes);

        foreach ($careerIds as $careerCode => $careerId) {
            $created = 0;

            if ($includeDefaultAccount && $careerCode === 'TIC' && $count > 0) {
                $this->createFixedRegisteredStudent(
                    'alumno@example.com',
                    'Alumno',
                    'Alumno',
                    $entry,
                    $careerId,
                    currentTerm: $term,
                    studentNumber: '2026001',
                );
                $created++;
            }

            for ($i = 1; $created < $count; $i++, $created++) {
                $this->createDemoRegisteredStudent(
                    'fresh',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 100,
                );
            }
        }
    }
}
