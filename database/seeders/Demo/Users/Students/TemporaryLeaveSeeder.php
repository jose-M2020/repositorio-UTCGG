<?php

namespace Database\Seeders\Demo\Users\Students;

use App\Enums\AcademicStatus;
use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Students on temporary leave since they reached `status_term` (term frozen
 * for cohort advance). `term` picks the generation (its term in the reference period).
 */
class TemporaryLeaveSeeder extends Seeder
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
        $entry = DemoCalendar::entryFor(max(1, (int) ($scenario['term'] ?? 6)));
        $statusTerm = max(1, (int) ($scenario['status_term'] ?? 3));

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            for ($i = 1; $i <= $count; $i++) {
                $profile = $this->createDemoRegisteredStudent(
                    'leave',
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    scenarioOffset: 400,
                    untilTerm: $statusTerm,
                );

                if ($profile === null || $profile->academic_status !== AcademicStatus::Active) {
                    continue;
                }

                $this->lifecycle()->setTemporaryLeave($profile, $this->anchorPeriod($profile), null, 'Demo: baja temporal');
            }
        }
    }
}
