<?php

namespace Database\Seeders\Demo;

use Database\Seeders\Demo\Academic\AcademicPeriodsSeeder;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder;
use Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder;
use Database\Seeders\Demo\Projects\PeriodEnrollmentsDemoSeeder;
use Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder;
use Database\Seeders\Demo\Projects\RepositoriesDemoSeeder;
use Database\Seeders\Demo\Support\DemoProfileDefinition;
use Database\Seeders\Demo\Users\StaffAccountsSeeder;
use Database\Seeders\Demo\Users\Students\StudentsSuiteSeeder;
use Database\Seeders\Demo\Users\TeachersPoolSeeder;
use Illuminate\Database\Seeder;

/**
 * Full local/demo dataset. Never run in production.
 */
class DemoSuiteSeeder extends Seeder
{
    public function run(?DemoProfileDefinition $profile = null): void
    {
        $careers = $profile?->careerCodes() ?: ['TIC'];
        $scenarios = $profile?->scenarios ?? [];

        $this->call([
            AcademicPeriodsSeeder::class,
        ]);

        $this->callWith(DevelopmentCurriculumSeeder::class, [
            'careerCodes' => $careers,
        ]);

        $this->call(StaffAccountsSeeder::class);

        $this->callWith(TeachersPoolSeeder::class, [
            'careerCodes' => $careers,
        ]);

        $this->callWith(StudentsSuiteSeeder::class, [
            'scenarios' => $scenarios,
            'defaultCareers' => $careers,
        ]);

        $this->call(ProjectPeriodDemoSeeder::class);

        $this->callWith(PeriodEnrollmentsDemoSeeder::class, [
            'profile' => $profile,
        ]);

        $this->call([
            AcademicAdvisorCapacitySeeder::class,
            BusinessAdvisorScenariosSeeder::class,
        ]);

        $this->callWith(RepositoriesDemoSeeder::class, [
            'profile' => $profile,
        ]);
    }
}
