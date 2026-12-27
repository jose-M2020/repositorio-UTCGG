<?php

namespace Database\Seeders\Demo\Users\Students;

use App\Enums\AcademicStatus;
use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Students titled right after graduating the TSU stage on `status_term`
 * (academic_status = titled). `term` picks the generation (its term in the reference period).
 */
class TitledSeeder extends Seeder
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
        $entry = DemoCalendar::entryFor(max(1, (int) ($scenario['term'] ?? 12)));
        $statusTerm = max(1, (int) ($scenario['status_term'] ?? 6));

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $profile = $this->createDemoRegisteredStudent(
                    'titled',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    scenarioOffset: 700,
                    untilTerm: $statusTerm,
                );

                if ($profile === null || $profile->academic_status !== AcademicStatus::Active) {
                    continue;
                }

                $period = $this->anchorPeriod($profile);
                $profile = $this->lifecycle()->graduateStage($profile, $period);
                $this->lifecycle()->titleStage($profile, $period);
            }
        }
    }
}
