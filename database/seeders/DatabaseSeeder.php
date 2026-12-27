<?php

namespace Database\Seeders;

use Database\Seeders\Demo\Academic\AcademicPeriodsSeeder;
use Database\Seeders\Demo\Academic\CohortAdvanceDemoSeeder;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder;
use Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder;
use Database\Seeders\Demo\DemoSuiteSeeder;
use Database\Seeders\Demo\Projects\PeriodEnrollmentsDemoSeeder;
use Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder;
use Database\Seeders\Demo\Projects\RepositoriesDemoSeeder;
use Database\Seeders\Demo\Support\DemoProfiles;
use Database\Seeders\Demo\Users\StaffAccountsSeeder;
use Database\Seeders\Demo\Users\Students\DroppedSeeder;
use Database\Seeders\Demo\Users\Students\EngineeringSeeder;
use Database\Seeders\Demo\Users\Students\FreshCohortSeeder;
use Database\Seeders\Demo\Users\Students\GraduatedStageSeeder;
use Database\Seeders\Demo\Users\Students\MidProgressSeeder;
use Database\Seeders\Demo\Users\Students\NearGraduationSeeder;
use Database\Seeders\Demo\Users\Students\StudentsSuiteSeeder;
use Database\Seeders\Demo\Users\Students\TemporaryLeaveSeeder;
use Database\Seeders\Demo\Users\Students\TitledSeeder;
use Database\Seeders\Demo\Users\Students\WithoutAnchorSeeder;
use Database\Seeders\Demo\Users\TeachersPoolSeeder;
use Database\Seeders\Foundation\PermissionsSeeder;
use Database\Seeders\Institution\CareerSeeder;
use Database\Seeders\Institution\EducationLevelSeeder;
use Database\Seeders\Institution\ProjectTypeSeeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * Uncomment ONE preset (or mix carefully). Prefer `--class=` for a single seeder;
     * ready-made commands: docs/technical/database-seeders.md.
     *
     * Demo volumes: typed profiles in Demo\Support\DemoProfiles
     * (small / medium / large). Select with DEMO_SEED_PROFILE env var.
     */
    public function run(): void
    {
        // ------------------------------------------------------------------
        // Preset A — foundation only (roles/permissions). Empty-ish bootstrap.
        // ------------------------------------------------------------------
        // $this->call([
        //     PermissionsSeeder::class,
        // ]);

        // ------------------------------------------------------------------
        // Preset B — institution catalogs only (no fake users). Good for staging
        // mirrors where catalogs are preloaded and the rest is created in the UI.
        // ------------------------------------------------------------------
        // $this->call([
        //     PermissionsSeeder::class,
        //     EducationLevelSeeder::class,
        //     CareerSeeder::class,
        //     ProjectTypeSeeder::class,
        // ]);

        // ------------------------------------------------------------------
        // Preset C — local full demo (default). NEVER enable in production.
        // Catalogs + periods + curriculum + staff/teachers/students + advisors.
        // ------------------------------------------------------------------
        $this->call([
            PermissionsSeeder::class,
            EducationLevelSeeder::class,
            CareerSeeder::class,
            ProjectTypeSeeder::class,
        ]);

        $this->callWith(DemoSuiteSeeder::class, [
            'profile' => DemoProfiles::resolve(),
        ]);

        // ------------------------------------------------------------------
        // Optional single slices (keep commented; or use artisan --class=…)
        // ------------------------------------------------------------------
        // $this->call(AcademicPeriodsSeeder::class);
        // $this->call(DevelopmentCurriculumSeeder::class);
        // $this->call(StaffAccountsSeeder::class);
        // $this->call(TeachersPoolSeeder::class);
        // $this->call(StudentsSuiteSeeder::class);
        // $this->call(FreshCohortSeeder::class);
        // $this->call(MidProgressSeeder::class);
        // $this->call(EngineeringSeeder::class);
        // $this->call(NearGraduationSeeder::class);
        // $this->call(TemporaryLeaveSeeder::class);
        // $this->call(DroppedSeeder::class);
        // $this->call(GraduatedStageSeeder::class);
        // $this->call(TitledSeeder::class);
        // $this->call(WithoutAnchorSeeder::class);
        // $this->call(ProjectPeriodDemoSeeder::class);
        // $this->call(PeriodEnrollmentsDemoSeeder::class);
        // $this->call(CohortAdvanceDemoSeeder::class);
        // $this->call(AcademicAdvisorCapacitySeeder::class);
        // $this->call(BusinessAdvisorScenariosSeeder::class);
        // $this->call(RepositoriesDemoSeeder::class);
    }
}
