<?php

namespace Database\Seeders\Demo\Users\Students;

use App\Enums\AcademicStatus;
use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Students titled after stage graduation (academic_status = titled).
 */
class TitledSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2024-1';
        $entry = $this->periodByCode($entryCode) ?? $this->currentOrLatestPeriod();
        $periodCode = is_string($scenario['status_period'] ?? null) ? $scenario['status_period'] : '2026-1';
        $period = $this->periodByCode($periodCode) ?? $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $period === null) {
            $this->command?->warn('TitledSeeder skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 1));
        $term = max(1, (int) ($scenario['term'] ?? 6));

        $careerIds = $this->careerIdsByCodes($careerCodes);

        foreach ($careerIds as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $profile = $this->createDemoRegisteredStudent(
                    'titled',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 700,
                );

                if ($profile === null || $profile->academic_status === AcademicStatus::Titled) {
                    continue;
                }

                if ($profile->academic_status !== AcademicStatus::Graduated) {
                    $profile = $this->lifecycle()->graduateStage($profile, $period);
                }

                $this->lifecycle()->titleStage($profile, $period);
            }
        }
    }
}
