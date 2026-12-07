<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active students mid-plan (term 3–4) with anchor.
 */
class MidProgressSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    public function run(): void
    {
        $entry = $this->periodByCode('2025-1')
            ?? $this->periodByCode('2024-3')
            ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn('MidProgressSeeder skipped: no academic periods.');

            return;
        }

        $students = [
            ['student.mid.01@example.com', 'Camila', 'Curso', 3, '2025001'],
            ['student.mid.02@example.com', 'Diego', 'Curso', 4, '2025002'],
            ['student.mid.03@example.com', 'Renata', 'Curso', 4, '2025003'],
        ];

        foreach ($students as [$email, $firstName, $lastName, $term, $number]) {
            $this->createRegisteredStudent(
                $email,
                $firstName,
                $lastName,
                $entry,
                currentTerm: $term,
                studentNumber: $number,
            );
        }
    }
}
