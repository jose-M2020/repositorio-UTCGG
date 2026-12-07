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

    public function run(): void
    {
        $entry = $this->periodByCode('2024-3') ?? $this->currentOrLatestPeriod();
        $gradPeriod = $this->periodByCode('2026-2') ?? $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $gradPeriod === null) {
            $this->command?->warn('GraduatedStageSeeder skipped: no academic periods.');

            return;
        }

        $profile = $this->createRegisteredStudent(
            'student.graduated.01@example.com',
            'Mariana',
            'Egresada',
            $entry,
            currentTerm: 6,
            studentNumber: '2024301',
        );

        if ($profile === null || $profile->academic_status === AcademicStatus::Graduated) {
            return;
        }

        $this->lifecycle()->graduateStage($profile, $gradPeriod);
    }
}
