<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students on the last term of the TSU stage (term 6) — needs_decision in cohort advance.
 */
class NearGraduationSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    public function run(): void
    {
        $entry = $this->periodByCode('2024-3')
            ?? $this->periodByCode('2025-1')
            ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('NearGraduationSeeder skipped: no academic periods.');

            return;
        }

        $students = [
            ['student.boundary.01@example.com', 'Lucía', 'Limite', '2024001'],
            ['student.boundary.02@example.com', 'Emiliano', 'Limite', '2024002'],
        ];

        foreach ($students as [$email, $firstName, $lastName, $number]) {
            $this->createRegisteredStudent(
                $email,
                $firstName,
                $lastName,
                $entry,
                currentTerm: 6,
                studentNumber: $number,
            );
        }
    }
}
