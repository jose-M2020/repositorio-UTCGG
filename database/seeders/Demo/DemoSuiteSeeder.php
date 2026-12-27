<?php

namespace Database\Seeders\Demo;

use Database\Seeders\Demo\Academic\AcademicPeriodsSeeder;
use Database\Seeders\Demo\Academic\CohortAdvanceDemoSeeder;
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
 * Full local/demo dataset, replayed on the calendar (DemoCalendar): students
 * are seeded up to the historic period, its projects are created and closed,
 * then the cohort advance brings everyone to the reference period, where the
 * current projects are created. Never run in production.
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

        // The students stand in the historic period: its projects are created and closed there.
        $this->call([
            ProjectPeriodDemoSeeder::class,
            AcademicAdvisorCapacitySeeder::class,
            BusinessAdvisorScenariosSeeder::class,
        ]);

        $this->callWith(PeriodEnrollmentsDemoSeeder::class, [
            'profile' => $profile,
            'historic' => true,
        ]);

        $this->callWith(RepositoriesDemoSeeder::class, [
            'profile' => $profile,
            'historic' => true,
        ]);

        // Cohort advance up to the reference period, then its projects.
        $this->call(CohortAdvanceDemoSeeder::class);

        $this->callWith(PeriodEnrollmentsDemoSeeder::class, [
            'profile' => $profile,
        ]);

        $this->callWith(RepositoriesDemoSeeder::class, [
            'profile' => $profile,
        ]);
    }
}
