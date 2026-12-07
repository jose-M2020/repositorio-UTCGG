<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Students on temporary leave (term frozen for cohort advance).
 */
class TemporaryLeaveSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    public function run(): void
    {
        $entry = $this->periodByCode('2025-2') ?? $this->currentOrLatestPeriod();
        $statusPeriod = $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $statusPeriod === null) {
            $this->command?->warn('TemporaryLeaveSeeder skipped: no academic periods.');

            return;
        }

        $profile = $this->createRegisteredStudent(
            'student.leave.01@example.com',
            'Paula',
            'BajaTemporal',
            $entry,
            currentTerm: 3,
            studentNumber: '2025101',
        );

        if ($profile === null) {
            return;
        }

        $this->lifecycle()->setTemporaryLeave($profile, $statusPeriod, null, 'Demo: baja temporal');
    }
}
