<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Dropped students (academic_status = dropped).
 */
class DroppedSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2025-1';
        $entry = $this->periodByCode($entryCode) ?? $this->currentOrLatestPeriod();
        $statusPeriodCode = is_string($scenario['status_period'] ?? null) ? $scenario['status_period'] : null;
        $statusPeriod = ($statusPeriodCode !== null ? $this->periodByCode($statusPeriodCode) : null)
            ?? $this->currentOrLatestPeriod()
            ?? $entry;

        if ($entry === null || $statusPeriod === null) {
            $this->command?->warn('DroppedSeeder skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 1));
        $term = max(1, (int) ($scenario['term'] ?? 2));

        $careerIds = $this->careerIdsByCodes($careerCodes);

        foreach ($careerIds as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $profile = $this->createDemoRegisteredStudent(
                    'dropped',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 500,
                );

                if ($profile === null) {
                    continue;
                }

                $this->lifecycle()->dropStudent($profile, $statusPeriod, null, 'Demo: baja definitiva');
            }
        }
    }
}
