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
    /**
     * @param  array{careers?: list<string>, scenarios?: list<array<string, mixed>>}  $profileConfig
     */
    public function run(array $profileConfig = []): void
    {
        $careers = is_array($profileConfig['careers'] ?? null) && $profileConfig['careers'] !== []
            ? array_values($profileConfig['careers'])
            : ['TIC'];
        $scenarios = is_array($profileConfig['scenarios'] ?? null)
            ? array_values($profileConfig['scenarios'])
            : [];

        $this->call([
            AcademicPeriodsSeeder::class,
        ]);

        $this->callWith(DevelopmentCurriculumSeeder::class, [
            'careerCodes' => $careers,
        ]);

        $this->call([
            StaffAccountsSeeder::class,
            TeachersPoolSeeder::class,
        ]);

        $this->callWith(StudentsSuiteSeeder::class, [
            'scenarios' => $scenarios,
            'defaultCareers' => $careers,
        ]);

        $this->call([
            ProjectPeriodDemoSeeder::class,
            RepositoriesDemoSeeder::class,
            AcademicAdvisorCapacitySeeder::class,
            BusinessAdvisorScenariosSeeder::class,
        ]);
    }
}
