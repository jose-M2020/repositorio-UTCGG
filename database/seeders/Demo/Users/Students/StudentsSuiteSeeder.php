<?php

namespace Database\Seeders\Demo\Users\Students;

use Illuminate\Database\Seeder;

/**
 * Runs all student lifecycle demo scenarios.
 */
class StudentsSuiteSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            FreshCohortSeeder::class,
            MidProgressSeeder::class,
            NearGraduationSeeder::class,
            TemporaryLeaveSeeder::class,
            DroppedSeeder::class,
            GraduatedStageSeeder::class,
            TitledSeeder::class,
            WithoutAnchorSeeder::class,
        ]);
    }
}
