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

    public function run(): void
    {
        $entry = $this->periodByCode('2025-1') ?? $this->currentOrLatestPeriod();
        $statusPeriod = $this->currentOrLatestPeriod() ?? $entry;

        if ($entry === null || $statusPeriod === null) {
            $this->command?->warn('DroppedSeeder skipped: no academic periods.');

            return;
        }

        $profile = $this->createRegisteredStudent(
            'student.dropped.01@example.com',
            'Andrés',
            'Baja',
            $entry,
            currentTerm: 2,
            studentNumber: '2025201',
        );

        if ($profile === null) {
            return;
        }

        $this->lifecycle()->dropStudent($profile, $statusPeriod, null, 'Demo: baja definitiva');
    }
}
