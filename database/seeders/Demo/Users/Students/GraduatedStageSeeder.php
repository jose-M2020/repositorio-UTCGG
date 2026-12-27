<?php

namespace Database\Seeders\Demo\Users\Students;

use App\Enums\AcademicStatus;
use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Students who graduated the TSU stage on `status_term` and didn't continue
 * (academic_status = graduated). `term` picks the generation (its term in the reference period).
 */
class GraduatedStageSeeder extends Seeder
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
        $count = max(0, (int) ($scenario['student_count'] ?? 1));
        $entry = DemoCalendar::entryFor(max(1, (int) ($scenario['term'] ?? 9)));
        $statusTerm = max(1, (int) ($scenario['status_term'] ?? 6));

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $profile = $this->createDemoRegisteredStudent(
                    'graduated',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    scenarioOffset: 600,
                    untilTerm: $statusTerm,
                );

                if ($profile === null || $profile->academic_status !== AcademicStatus::Active) {
                    continue;
                }

                $this->lifecycle()->graduateStage($profile, $this->anchorPeriod($profile));
            }
        }
    }
}
