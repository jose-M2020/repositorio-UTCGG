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

    public function run(): void
    {
        $entry = $this->periodByCode('2024-1') ?? $this->currentOrLatestPeriod();
        $period = $this->periodByCode('2026-1') ?? $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $period === null) {
            $this->command?->warn('TitledSeeder skipped: no academic periods.');

            return;
        }

        $profile = $this->createRegisteredStudent(
            'student.titled.01@example.com',
            'Jorge',
            'Titulado',
            $entry,
            currentTerm: 6,
            studentNumber: '2024401',
        );

        if ($profile === null) {
            return;
        }

        if ($profile->academic_status === AcademicStatus::Titled) {
            return;
        }

        if ($profile->academic_status !== AcademicStatus::Graduated) {
            $profile = $this->lifecycle()->graduateStage($profile, $period);
        }

        $this->lifecycle()->titleStage($profile, $period);
    }
}
