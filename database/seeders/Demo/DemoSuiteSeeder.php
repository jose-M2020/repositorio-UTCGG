<?php

namespace Database\Seeders\Demo;

use Database\Seeders\Demo\Academic\AcademicPeriodsSeeder;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder;
use Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder;
use Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder;
use Database\Seeders\Demo\Projects\RepositoriesDemoSeeder;
use Database\Seeders\Demo\Users\StaffAccountsSeeder;
use Database\Seeders\Demo\Users\Students\StudentsSuiteSeeder;
use Database\Seeders\Demo\Users\TeachersPoolSeeder;
use Illuminate\Database\Seeder;

/**
 * Full local/demo dataset. Never run in production.
 */
class DemoSuiteSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AcademicPeriodsSeeder::class,
            DevelopmentCurriculumSeeder::class,
            StaffAccountsSeeder::class,
            TeachersPoolSeeder::class,
            StudentsSuiteSeeder::class,
            ProjectPeriodDemoSeeder::class,
            RepositoriesDemoSeeder::class,
            AcademicAdvisorCapacitySeeder::class,
            BusinessAdvisorScenariosSeeder::class,
        ]);
    }
}
