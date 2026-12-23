<?php

namespace Tests\Feature\ProjectPeriods;

use App\Enums\ProjectPeriodStatus;
use App\Models\AcademicPeriod;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\User;
use App\Services\Academic\ProjectPeriodBackfillService;
use App\Services\Academic\ProjectPeriodStatusSyncService;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ProjectPeriodAcademicBridgeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_director_can_create_project_period_linked_to_academic_period(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $academicPeriod = AcademicPeriod::factory()->forSlot(2026, 1, 1)->create();
        $projectType = ProjectType::query()->where('code', 'internship')->firstOrFail();

        $response = $this->actingAs($director)->post(route('project_periods.store'), [
            'project_type_id' => $projectType->id,
            'academic_period_id' => $academicPeriod->id,
            'enrollment_opens_at' => '2026-01-10',
            'enrollment_closes_at' => '2026-01-31',
        ]);

        $response->assertRedirect();
        $period = ProjectPeriod::query()
            ->where('project_type_id', $projectType->id)
            ->where('academic_period_id', $academicPeriod->id)
            ->first();

        $this->assertNotNull($period);
        $this->assertSame(ProjectPeriodStatus::Draft, $period->status);
        $this->assertSame('2026-01-10', $period->enrollment_opens_at?->toDateString());
        $this->assertSame('2026-01-31', $period->enrollment_closes_at?->toDateString());
    }

    public function test_unique_academic_period_and_project_type_is_enforced(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $academicPeriod = AcademicPeriod::factory()->forSlot(2026, 2, 2)->create();
        $projectType = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        ProjectPeriod::factory()->create([
            'project_type_id' => $projectType->id,
            'academic_period_id' => $academicPeriod->id,
        ]);

        $this->actingAs($director)->post(route('project_periods.store'), [
            'project_type_id' => $projectType->id,
            'academic_period_id' => $academicPeriod->id,
        ])->assertSessionHasErrors('academic_period_id');
    }

    public function test_sync_status_opens_draft_when_enrollment_window_starts(): void
    {
        Carbon::setTestNow('2026-03-01');

        $period = ProjectPeriod::factory()->create([
            'status' => ProjectPeriodStatus::Draft->value,
            'enrollment_opens_at' => '2026-03-01',
            'enrollment_closes_at' => '2026-03-15',
        ]);

        app(ProjectPeriodStatusSyncService::class)->sync(Carbon::parse('2026-03-01'));

        $this->assertSame(
            ProjectPeriodStatus::Open,
            $period->fresh()->status,
        );
    }

    public function test_sync_status_closes_open_period_when_it_ends(): void
    {
        $period = ProjectPeriod::factory()->open()->create([
            'starts_at' => '2026-03-01',
            'ends_at' => '2026-06-30',
            'enrollment_opens_at' => '2026-03-01',
            'enrollment_closes_at' => '2026-03-15',
        ]);
        $service = app(ProjectPeriodStatusSyncService::class);

        $service->sync(Carbon::parse('2026-06-30'));
        $this->assertSame(ProjectPeriodStatus::Open, $period->fresh()->status);

        $service->sync(Carbon::parse('2026-07-01'));
        $this->assertSame(ProjectPeriodStatus::Closed, $period->fresh()->status);
    }

    public function test_academic_period_is_locked_once_there_are_repositories(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');
        $period = ProjectPeriod::factory()->open()->create([
            'project_type_id' => ProjectType::query()->where('code', 'integrative')->value('id'),
            'academic_period_id' => AcademicPeriod::factory()->forSlot(2026, 3, 39),
        ]);
        Repository::factory()->create([
            'project_type_id' => $period->project_type_id,
            'project_period_id' => $period->id,
        ]);
        $other = AcademicPeriod::factory()->forSlot(2027, 1, 40)->create();

        $this->actingAs($director)
            ->put(route('project_periods.update', $period), ['academic_period_id' => $other->id])
            ->assertSessionHasErrors('academic_period_id');

        $this->actingAs($director)
            ->put(route('project_periods.update', $period), [
                'academic_period_id' => $period->academic_period_id,
                'name' => 'Nuevo nombre',
            ])
            ->assertSessionHasNoErrors();
    }

    public function test_sync_status_ignores_periods_without_enrollment_dates(): void
    {
        $period = ProjectPeriod::factory()->create([
            'status' => ProjectPeriodStatus::Draft->value,
            'enrollment_opens_at' => null,
            'enrollment_closes_at' => null,
        ]);

        app(ProjectPeriodStatusSyncService::class)->sync(Carbon::parse('2026-06-01'));

        $this->assertSame(
            ProjectPeriodStatus::Draft,
            $period->fresh()->status,
        );
    }

    public function test_sync_status_does_not_reopen_closed_period(): void
    {
        $period = ProjectPeriod::factory()->closed()->create([
            'enrollment_opens_at' => '2026-01-01',
            'enrollment_closes_at' => '2026-12-31',
        ]);

        app(ProjectPeriodStatusSyncService::class)->sync(Carbon::parse('2026-06-01'));

        $this->assertSame(
            ProjectPeriodStatus::Closed,
            $period->fresh()->status,
        );
    }

    public function test_backfill_dry_run_reports_mappings_without_writing(): void
    {
        $this->allowLegacyProjectPeriodRows();

        $academicPeriod = AcademicPeriod::factory()->forSlot(2025, 1, 1)->create([
            'starts_at' => '2025-01-01',
            'ends_at' => '2025-04-30',
        ]);

        $projectType = ProjectType::query()->where('code', 'internship')->firstOrFail();

        $period = ProjectPeriod::withoutEvents(function () use ($projectType, $academicPeriod): ProjectPeriod {
            return ProjectPeriod::query()->create([
                'project_type_id' => $projectType->id,
                'academic_period_id' => null,
                'name' => 'Legacy',
                'starts_at' => '2025-02-01',
                'ends_at' => '2025-04-01',
                'status' => ProjectPeriodStatus::Draft->value,
            ]);
        });

        Artisan::call('academic:backfill-project-periods', ['--dry-run' => true]);

        $this->assertNull($period->fresh()->academic_period_id);

        $plan = app(ProjectPeriodBackfillService::class)->plan();
        $this->assertSame($academicPeriod->id, $plan['mappings'][0]['academic_period_id']);
    }

    public function test_show_includes_eligible_advisors_when_dates_come_from_academic_period(): void
    {
        Carbon::setTestNow('2026-10-15');

        $director = User::factory()->create();
        $director->assignRole('director');

        $academicPeriod = AcademicPeriod::factory()->forSlot(2026, 3, 30)->create();
        $projectType = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $period = ProjectPeriod::factory()
            ->forAcademicPeriod($academicPeriod)
            ->create([
                'project_type_id' => $projectType->id,
            ]);

        $teacher = User::factory()->teacher()->create();
        $this->seedTeacherCareer($teacher, 'TIC');

        $this->actingAs($director)
            ->get(route('project_periods.show', $period))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/project-periods/show')
                ->where('period.effective_starts_at', $academicPeriod->starts_at->toDateString())
                ->where('period.effective_ends_at', $academicPeriod->ends_at->toDateString())
                ->has('eligibleAdvisors', 1)
                ->where('eligibleAdvisors.0.user_id', $teacher->id));
    }

    public function test_career_director_show_scopes_eligible_advisors_to_managed_careers(): void
    {
        Carbon::setTestNow('2026-10-15');

        $careerDirector = User::factory()->teacher()->create();
        $careerDirector->assignRole('career_director');
        $this->seedCareerDirector($careerDirector, 'TIC');

        $academicPeriod = AcademicPeriod::factory()->forSlot(2026, 3, 31)->create();
        $projectType = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $period = ProjectPeriod::factory()
            ->forAcademicPeriod($academicPeriod)
            ->create([
                'project_type_id' => $projectType->id,
            ]);

        $ticTeacher = User::factory()->teacher()->create();
        $this->seedTeacherCareer($ticTeacher, 'TIC');

        $otherTeacher = User::factory()->teacher()->create();
        $this->seedTeacherCareer($otherTeacher, 'MM');

        $this->actingAs($careerDirector)
            ->get(route('project_periods.show', $period))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/project-periods/show')
                ->has('eligibleAdvisors')
                ->where(
                    'eligibleAdvisors',
                    fn ($advisors) => collect($advisors)->pluck('user_id')->contains($ticTeacher->id)
                        && ! collect($advisors)->pluck('user_id')->contains($otherTeacher->id),
                )
                ->has('careers', 1)
                ->where('careers.0.code', 'TIC'));
    }

    public function test_backfill_fails_on_collision_for_same_type_and_academic_period(): void
    {
        $this->allowLegacyProjectPeriodRows();

        $academicPeriod = AcademicPeriod::factory()->forSlot(2025, 2, 2)->create([
            'starts_at' => '2025-05-01',
            'ends_at' => '2025-08-31',
        ]);

        $projectType = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        ProjectPeriod::withoutEvents(function () use ($projectType, $academicPeriod): void {
            ProjectPeriod::query()->create([
                'project_type_id' => $projectType->id,
                'academic_period_id' => null,
                'name' => 'Legacy A',
                'starts_at' => '2025-05-10',
                'ends_at' => '2025-08-20',
                'status' => ProjectPeriodStatus::Draft->value,
            ]);

            ProjectPeriod::query()->create([
                'project_type_id' => $projectType->id,
                'academic_period_id' => null,
                'name' => 'Legacy B',
                'starts_at' => '2025-05-15',
                'ends_at' => '2025-08-25',
                'status' => ProjectPeriodStatus::Draft->value,
            ]);
        });

        $this->assertSame(1, Artisan::call('academic:backfill-project-periods'));
    }

    private function allowLegacyProjectPeriodRows(): void
    {
        Schema::table('project_periods', function (Blueprint $table): void {
            $table->foreignId('academic_period_id')->nullable()->change();
        });
    }
}