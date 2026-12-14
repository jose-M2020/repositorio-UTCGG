<?php

namespace Database\Seeders;

use Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder;
use Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder;
use Database\Seeders\Demo\Academic\AcademicPeriodsSeeder;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Demo\DemoSuiteSeeder;
use Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder;
use Database\Seeders\Demo\Projects\RepositoriesDemoSeeder;
use Database\Seeders\Demo\Users\StaffAccountsSeeder;
use Database\Seeders\Demo\Users\Students\DroppedSeeder;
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
     * Default demo profile when DEMO_SEED_PROFILE env var is not set.
     * Available profiles: small (CI), medium (local dev), large (Cohort Advance testing).
     */
    public const DEFAULT_DEMO_PROFILE = 'large';

    /**
     * Declarative demo profiles and student lifecycle scenarios.
     * Deterministic — no interactive prompts or CLI flags required.
     */
    public const DEMO_PROFILES_JSON = <<<'JSON'
    {
        "small": {
            "careers": ["TIC"],
            "scenarios": [
                { "type": "fresh_cohort", "student_count": 2, "entry_period": "2026-3", "term": 1, "include_default_account": true },
                { "type": "mid_progress", "student_count": 1, "entry_period": "2025-1", "terms": [3] },
                { "type": "near_graduation", "student_count": 1, "entry_period": "2024-3", "term": 6 },
                { "type": "temporary_leave", "student_count": 1, "entry_period": "2025-2", "term": 3 },
                { "type": "dropped", "student_count": 1, "entry_period": "2025-1", "term": 2 },
                { "type": "graduated_stage", "student_count": 1, "entry_period": "2024-3", "status_period": "2026-2", "term": 6 },
                { "type": "titled", "student_count": 1, "entry_period": "2024-1", "status_period": "2026-1", "term": 6 },
                { "type": "without_anchor", "student_count": 1 }
            ]
        },
        "medium": {
            "careers": ["TIC", "G"],
            "scenarios": [
                { "type": "fresh_cohort", "student_count": 4, "entry_period": "2026-3", "term": 1, "include_default_account": true },
                { "type": "mid_progress", "student_count": 3, "entry_period": "2025-1", "terms": [3, 4] },
                { "type": "near_graduation", "student_count": 2, "entry_period": "2024-3", "term": 6 },
                { "type": "temporary_leave", "student_count": 1, "entry_period": "2025-2", "term": 3 },
                { "type": "dropped", "student_count": 1, "entry_period": "2025-1", "term": 2 },
                { "type": "graduated_stage", "student_count": 1, "entry_period": "2024-3", "status_period": "2026-2", "term": 6 },
                { "type": "titled", "student_count": 1, "entry_period": "2024-1", "status_period": "2026-1", "term": 6 },
                { "type": "without_anchor", "student_count": 2 }
            ]
        },
        "large": {
            "careers": ["TIC", "G", "MM", "ER"],
            "scenarios": [
                { "type": "fresh_cohort", "student_count": 90, "entry_period": "2026-3", "term": 1, "include_default_account": true },
                { "type": "mid_progress", "student_count": 80, "entry_period": "2025-1", "terms": [2, 3, 4, 5] },
                { "type": "near_graduation", "student_count": 50, "entry_period": "2024-3", "term": 11 },
                { "type": "temporary_leave", "student_count": 2, "entry_period": "2025-2", "term": 3 },
                { "type": "dropped", "student_count": 2, "entry_period": "2025-1", "term": 2 },
                { "type": "graduated_stage", "student_count": 50, "entry_period": "2024-3", "status_period": "2026-2", "term": 6 },
                { "type": "titled", "student_count": 50, "entry_period": "2024-1", "status_period": "2026-1", "term": 6 },
                { "type": "without_anchor", "student_count": 3 }
            ]
        }
    }
    JSON;

    /**
     * Seed the application's database.
     *
     * Uncomment ONE preset (or mix carefully). Prefer `--class=` for a single seeder;
     * ready-made commands: docs/technical/database-seeders.md.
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
            'profileConfig' => $this->resolveDemoProfile(),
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
        // $this->call(NearGraduationSeeder::class);
        // $this->call(TemporaryLeaveSeeder::class);
        // $this->call(DroppedSeeder::class);
        // $this->call(GraduatedStageSeeder::class);
        // $this->call(TitledSeeder::class);
        // $this->call(WithoutAnchorSeeder::class);
        // $this->call(ProjectPeriodDemoSeeder::class);
        // $this->call(RepositoriesDemoSeeder::class);
        // $this->call(AcademicAdvisorCapacitySeeder::class);
        // $this->call(BusinessAdvisorScenariosSeeder::class);
    }

    /**
     * @return array{careers?: list<string>, scenarios?: list<array<string, mixed>>}
     */
    private function resolveDemoProfile(): array
    {
        /** @var array<string, array{careers?: list<string>, scenarios?: list<array<string, mixed>>}> $profiles */
        $profiles = json_decode(self::DEMO_PROFILES_JSON, true, 512, JSON_THROW_ON_ERROR);
        $selected = (string) env('DEMO_SEED_PROFILE', self::DEFAULT_DEMO_PROFILE);

        return $profiles[$selected] ?? $profiles[self::DEFAULT_DEMO_PROFILE] ?? [];
    }
}
