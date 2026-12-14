<?php

namespace Database\Seeders\Demo\Users\Students;

use App\Enums\AcademicStatus;
use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Students who graduated the current stage (academic_status = graduated).
 */
class GraduatedStageSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : '2024-3';
        $entry = $this->periodByCode($entryCode) ?? $this->currentOrLatestPeriod();
        $gradPeriodCode = is_string($scenario['status_period'] ?? null) ? $scenario['status_period'] : '2026-2';
        $gradPeriod = $this->periodByCode($gradPeriodCode) ?? $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $gradPeriod === null) {
            $this->command?->warn('GraduatedStageSeeder skipped: no academic periods.');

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
                    'graduated',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: $term,
                    scenarioOffset: 600,
                );

                if ($profile === null || $profile->academic_status === AcademicStatus::Graduated) {
                    continue;
                }

                $this->lifecycle()->graduateStage($profile, $gradPeriod);
            }
        }
    }
}
