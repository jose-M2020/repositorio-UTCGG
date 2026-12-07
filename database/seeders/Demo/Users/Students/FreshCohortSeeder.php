<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students at term 1 with anchor — ready for cohort advance.
 */
class FreshCohortSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    public function run(): void
    {
        $entry = $this->periodByCode('2026-3') ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('FreshCohortSeeder skipped: no academic periods.');

            return;
        }

        $students = [
            ['alumno@example.com', 'Alumno', 'Alumno', '2026001'],
            ['student.fresh.01@example.com', 'Sofía', 'Inicio', '2026002'],
            ['student.fresh.02@example.com', 'Mateo', 'Inicio', '2026003'],
            ['student.fresh.03@example.com', 'Valentina', 'Inicio', '2026004'],
            ['student.fresh.04@example.com', 'Santiago', 'Inicio', '2026005'],
        ];

        foreach ($students as [$email, $firstName, $lastName, $number]) {
            $this->createRegisteredStudent(
                $email,
                $firstName,
                $lastName,
                $entry,
                currentTerm: 1,
                studentNumber: $number,
            );
        }
    }
}
