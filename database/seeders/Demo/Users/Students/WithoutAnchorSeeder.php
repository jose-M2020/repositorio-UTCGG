<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Illuminate\Database\Seeder;

/**
 * Active shells without registerStudent — appear in cohort-advance without_anchor count.
 */
class WithoutAnchorSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    public function run(): void
    {
        $students = [
            ['student.no-anchor.01@example.com', 'Nora', 'SinAncla'],
            ['student.no-anchor.02@example.com', 'Oscar', 'SinAncla'],
            ['student.no-anchor.03@example.com', 'Patricia', 'SinAncla'],
        ];

        foreach ($students as [$email, $firstName, $lastName]) {
            $this->createUnanchoredStudent($email, $firstName, $lastName);
        }
    }
}
