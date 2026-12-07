<?php

namespace Tests\Feature\ProjectPeriods;

use App\Enums\AcademicStatus;
use App\Enums\ParticipantStatus;
use App\Models\CurriculumRequirement;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\ProjectType;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\Academic\CurriculumService;
use App\Services\Advisors\PeriodEnrollmentService;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PeriodEnrollmentBulkPreviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    public function test_preview_excludes_already_enrolled_students(): void
    {
        [$period, $aligned, $director] = $this->periodWithAlignedStudent();
        $other = $this->studentWithCurriculum(
            currentTerm: 6,
            projectTypeId: (int) $period->project_type_id,
            withRequirement: true,
            termRequirement: 6,
        );

        app(PeriodEnrollmentService::class)->enrollMany($period, [$aligned->id]);

        $response = $this->actingAs($director)
            ->postJson(route('project_periods.participants.preview', $period), [
                'plan_aligned' => false,
                'per_page' => 50,
            ]);

        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id');

        $this->assertFalse($ids->contains($aligned->id));
        $this->assertTrue($ids->contains($other->id));
        $this->assertSame(1, $response->json('meta.total'));
    }

    public function test_preview_plan_aligned_only_returns_requirement_match(): void
    {
        [$period, $aligned, $director] = $this->periodWithAlignedStudent();
        $misaligned = $this->studentWithCurriculum(
            currentTerm: 5,
            projectTypeId: (int) $period->project_type_id,
            withRequirement: true,
            termRequirement: 6,
        );

        $response = $this->actingAs($director)
            ->postJson(route('project_periods.participants.preview', $period), [
                'plan_aligned' => true,
                'per_page' => 50,
            ]);

        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id');

        $this->assertTrue($ids->contains($aligned->id));
        $this->assertFalse($ids->contains($misaligned->id));
        $this->assertTrue(
            collect($response->json('data'))
                ->every(fn (array $row): bool => $row['plan_aligned'] === true),
        );
    }

    public function test_preview_paginates_candidates(): void
    {
        [$period, , $director] = $this->periodWithAlignedStudent();

        for ($i = 0; $i < 3; $i++) {
            $this->studentWithCurriculum(
                currentTerm: 6,
                projectTypeId: (int) $period->project_type_id,
                withRequirement: true,
                termRequirement: 6,
            );
        }

        $first = $this->actingAs($director)
            ->postJson(route('project_periods.participants.preview', $period), [
                'plan_aligned' => false,
                'page' => 1,
                'per_page' => 2,
            ]);

        $first->assertOk();
        $this->assertCount(2, $first->json('data'));
        $this->assertSame(1, $first->json('meta.current_page'));
        $this->assertGreaterThan(1, $first->json('meta.last_page'));
        $this->assertSame(4, $first->json('meta.total'));

        $second = $this->actingAs($director)
            ->postJson(route('project_periods.participants.preview', $period), [
                'plan_aligned' => false,
                'page' => 2,
                'per_page' => 2,
            ]);

        $second->assertOk();
        $this->assertNotEmpty($second->json('data'));
        $this->assertEmpty(
            array_intersect(
                collect($first->json('data'))->pluck('id')->all(),
                collect($second->json('data'))->pluck('id')->all(),
            ),
        );
    }

    public function test_store_enrolls_multiple_user_ids(): void
    {
        [$period, $first, $director] = $this->periodWithAlignedStudent();
        $second = $this->studentWithCurriculum(
            currentTerm: 6,
            projectTypeId: (int) $period->project_type_id,
            withRequirement: true,
            termRequirement: 6,
        );

        $response = $this->actingAs($director)
            ->from(route('project_periods.show', $period))
            ->post(route('project_periods.participants.store', $period), [
                'user_ids' => [$first->id, $second->id],
            ]);

        $response->assertRedirect(route('project_periods.show', $period));
        $response->assertSessionHas('status');

        $this->assertDatabaseHas('project_period_participants', [
            'project_period_id' => $period->id,
            'user_id' => $first->id,
            'status' => ParticipantStatus::Enrolled->value,
        ]);
        $this->assertDatabaseHas('project_period_participants', [
            'project_period_id' => $period->id,
            'user_id' => $second->id,
            'status' => ParticipantStatus::Enrolled->value,
        ]);
    }

    public function test_preview_omits_non_active_students(): void
    {
        [$period, $active, $director] = $this->periodWithAlignedStudent();
        $inactive = $this->studentWithCurriculum(
            currentTerm: 6,
            projectTypeId: (int) $period->project_type_id,
            withRequirement: true,
            termRequirement: 6,
        );
        $inactive->studentProfile?->update([
            'academic_status' => AcademicStatus::TemporaryLeave->value,
        ]);

        $response = $this->actingAs($director)
            ->postJson(route('project_periods.participants.preview', $period), [
                'plan_aligned' => false,
            ]);

        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id');

        $this->assertTrue($ids->contains($active->id));
        $this->assertFalse($ids->contains($inactive->id));
    }

    /**
     * @return array{0: ProjectPeriod, 1: User, 2: User}
     */
    private function periodWithAlignedStudent(): array
    {
        $type = ProjectType::query()->where('code', 'integrative')->firstOrFail();
        $period = ProjectPeriod::factory()->open()->create([
            'project_type_id' => $type->id,
        ]);

        ProjectPeriodParticipant::query()->where('project_period_id', $period->id)->delete();

        $student = $this->studentWithCurriculum(
            currentTerm: 6,
            projectTypeId: $type->id,
            withRequirement: true,
            termRequirement: 6,
        );

        CurriculumRequirement::query()
            ->where('project_type_id', $type->id)
            ->where('term_number', 6)
            ->firstOrFail();

        $director = User::factory()->create();
        $director->assignRole('director');

        return [$period, $student, $director];
    }

    private function studentWithCurriculum(
        int $currentTerm,
        int $projectTypeId,
        bool $withRequirement,
        ?int $termRequirement = 6,
    ): User {
        $student = User::factory()->student()->create();
        $careerId = $this->careerId('TIC');
        $tsuLevelId = (int) \App\Models\EducationLevel::query()->where('code', 'TSU')->value('id');

        $service = app(CurriculumService::class);
        $curriculum = $service->createCurriculum(\App\Models\Career::query()->findOrFail($careerId), [
            'name' => 'Plan prueba '.fake()->uuid(),
            'applies_from' => '2022-09-01',
            'is_active' => true,
        ]);

        $service->addStage($curriculum, [
            'education_level_id' => $tsuLevelId,
            'total_terms' => 9,
        ]);

        if ($withRequirement) {
            $service->addRequirement($curriculum->fresh('stages'), [
                'project_type_id' => $projectTypeId,
                'term_number' => $termRequirement ?? 6,
            ]);
        }

        StudentProfile::query()->updateOrCreate(
            ['user_id' => $student->id],
            [
                'career_id' => $careerId,
                'curriculum_id' => $curriculum->id,
                'current_term' => $currentTerm,
                'education_level_id' => $tsuLevelId,
                'academic_status' => AcademicStatus::Active->value,
            ],
        );

        return $student->fresh('studentProfile');
    }
}
