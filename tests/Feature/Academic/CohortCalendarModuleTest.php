<?php

namespace Tests\Feature\Academic;

use App\Enums\AcademicStatus;
use App\Enums\ProjectPeriodStatus;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\Curriculum;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\Academic\AdvanceCohortTermService;
use App\Services\Academic\GenerateProjectPeriodsService;
use App\Services\Academic\ImportStudentTermsService;
use App\Services\Academic\TermProjection;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class CohortCalendarModuleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
        $this->seed(DevelopmentCurriculumSeeder::class);

        Curriculum::query()
            ->where('name', 'Plan ejemplo 2022')
            ->update(['applies_from' => '2018-01-01']);
    }

    public function test_projection_targets_requirement_sequence_with_anchor(): void
    {
        $anchor = AcademicPeriod::factory()->forSlot(2020, 1, 10)->create();
        $targetPeriod = AcademicPeriod::factory()->forSlot(2020, 3, 12)->create();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        // Demo plan: Integradora in terms 3 and 9; a term-1 student reaches term 3 two periods later.
        $profile = $this->seedRegisteredStudent($anchor, 1, '2024001');

        $projection = app(TermProjection::class);
        $eligible = $projection->eligibleStudentsForProjectPeriod($targetPeriod, $integrative, [$profile->career_id]);

        $this->assertCount(1, $eligible);
        $this->assertFalse($eligible->first()['confirmed']);
        $this->assertSame(12, $projection->targetSequence($profile, 3));
    }

    public function test_advance_cohort_preview_and_confirm_with_stage_boundary(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2018, 3, 1)->create();
        $destination = AcademicPeriod::factory()->forSlot(2020, 3, 2)->create();
        $profile = $this->seedRegisteredStudent($entry, 6, '2024002');

        $service = app(AdvanceCohortTermService::class);
        $director = User::factory()->create();
        $director->assignRole('director');

        $preview = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
            'stage_boundary_decisions' => [],
        ], preview: true);

        $this->assertTrue($preview['preview']);
        $boundaryRow = collect($preview['rows'])->firstWhere('student_profile_id', $profile->id);
        $this->assertNotNull($boundaryRow);
        $this->assertTrue($boundaryRow['at_stage_boundary']);
        $this->assertTrue($boundaryRow['needs_decision']);
        $this->assertSame('needs_decision', $boundaryRow['action']);
        $this->assertNotEmpty($boundaryRow['stage_name'] ?? $boundaryRow['stage_code']);
        $this->assertArrayHasKey('generation', $boundaryRow);
        $this->assertSame(
            'needs_decision',
            collect($preview['rows'])->first()['action'] ?? null,
            'Preview rows must surface needs_decision before other statuses',
        );

        $graduatePreview = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
            'stage_boundary_decisions' => [
                $profile->id => AdvanceCohortTermService::BOUNDARY_GRADUATE_STAGE,
            ],
        ], preview: false);

        $this->assertSame(1, $graduatePreview['processed']);
        $profile->refresh();
        $this->assertSame(AcademicStatus::Graduated, $profile->academic_status);

        $active = $this->seedRegisteredStudent($entry, 3, '2024003');
        $confirmPreview = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_CONFIRM,
            'career_ids' => [$active->career_id],
        ], preview: true);

        $this->assertGreaterThanOrEqual(1, count($confirmPreview['rows']));

        $confirmApplied = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_CONFIRM,
            'career_ids' => [$active->career_id],
        ], preview: false);

        $this->assertSame(1, $confirmApplied['processed']);
        $active->refresh();
        $this->assertSame($destination->id, $active->term_academic_period_id);
        $this->assertDatabaseHas('student_term_changes', [
            'student_profile_id' => $active->id,
            'reason' => StudentTermChangeReason::Confirm->value,
        ]);
    }

    public function test_advance_cohort_filters_by_entry_academic_period(): void
    {
        $entryA = AcademicPeriod::factory()->forSlot(2024, 3, 40)->create();
        $entryB = AcademicPeriod::factory()->forSlot(2025, 3, 43)->create();
        $destination = AcademicPeriod::factory()->forSlot(2026, 1, 44)->create();

        $fromA = $this->seedRegisteredStudent($entryA, 1, '2024A01');
        $fromB = $this->seedRegisteredStudent($entryB, 1, '2025B01');

        $service = app(AdvanceCohortTermService::class);
        $director = User::factory()->create();
        $director->assignRole('director');

        $options = $service->listEntryGenerationOptions([$fromA->career_id]);
        $optionIds = collect($options)->pluck('id')->all();
        $this->assertContains($entryA->id, $optionIds);
        $this->assertContains($entryB->id, $optionIds);

        $preview = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$fromA->career_id],
            'entry_academic_period_ids' => [$entryA->id],
        ], preview: true);

        $ids = collect($preview['rows'])->pluck('student_profile_id')->all();
        $this->assertContains($fromA->id, $ids);
        $this->assertNotContains($fromB->id, $ids);
    }

    public function test_advance_cohort_skips_destination_not_forward(): void
    {
        $earlier = AcademicPeriod::factory()->forSlot(2021, 1, 30)->create();
        $anchor = AcademicPeriod::factory()->forSlot(2021, 2, 31)->create();
        $profile = $this->seedRegisteredStudent($anchor, 2, '2024B01');

        $director = User::factory()->create();
        $director->assignRole('director');
        $service = app(AdvanceCohortTermService::class);

        $preview = $service->run($director, [
            'destination_academic_period_id' => $earlier->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
        ], preview: true);

        $row = collect($preview['rows'])->firstWhere('student_profile_id', $profile->id);
        $this->assertNotNull($row);
        $this->assertSame('skip_destination_not_forward', $row['action']);

        $sameAnchorPreview = $service->run($director, [
            'destination_academic_period_id' => $anchor->id,
            'mode' => AdvanceCohortTermService::MODE_CONFIRM,
            'career_ids' => [$profile->career_id],
        ], preview: true);

        $sameRow = collect($sameAnchorPreview['rows'])->firstWhere('student_profile_id', $profile->id);
        $this->assertNotNull($sameRow);
        $this->assertSame('skip_destination_not_forward', $sameRow['action']);

        $applied = $service->run($director, [
            'destination_academic_period_id' => $earlier->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
        ], preview: false);

        $this->assertSame(0, $applied['processed']);
        $profile->refresh();
        $this->assertSame(2, $profile->current_term);
        $this->assertSame($anchor->id, $profile->term_academic_period_id);
    }

    public function test_advance_cohort_skips_destination_gap_of_two_or_more_slots(): void
    {
        $anchor = AcademicPeriod::factory()->forSlot(2023, 1, 60)->create();
        AcademicPeriod::factory()->forSlot(2023, 2, 61)->create();
        $skippedSlotDestination = AcademicPeriod::factory()->forSlot(2023, 3, 62)->create();
        $profile = $this->seedRegisteredStudent($anchor, 2, '2024D01');

        $director = User::factory()->create();
        $director->assignRole('director');
        $service = app(AdvanceCohortTermService::class);

        $preview = $service->run($director, [
            'destination_academic_period_id' => $skippedSlotDestination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
        ], preview: true);

        $row = collect($preview['rows'])->firstWhere('student_profile_id', $profile->id);
        $this->assertNotNull($row);
        $this->assertSame('skip_destination_gap', $row['action']);

        $applied = $service->run($director, [
            'destination_academic_period_id' => $skippedSlotDestination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$profile->career_id],
        ], preview: false);

        $this->assertSame(0, $applied['processed']);
        $profile->refresh();
        $this->assertSame(2, $profile->current_term);
        $this->assertSame($anchor->id, $profile->term_academic_period_id);
    }

    public function test_entry_generation_options_include_min_anchor_sequence(): void
    {
        $anchor = AcademicPeriod::factory()->forSlot(2022, 1, 50)->create();
        AcademicPeriod::factory()->forSlot(2022, 2, 51)->create();
        $profile = $this->seedRegisteredStudent($anchor, 1, '2024C01');

        $service = app(AdvanceCohortTermService::class);
        $options = $service->listEntryGenerationOptions([$profile->career_id]);
        $option = collect($options)->firstWhere('id', $anchor->id);

        $this->assertNotNull($option);
        $this->assertSame(50, $option['min_anchor_sequence']);

        $minAnchor = $service->resolveMinAnchorSequence([$profile->career_id], [$anchor->id]);
        $this->assertSame(50, $minAnchor);
    }

    public function test_generate_project_periods_is_idempotent_and_skips_special_project(): void
    {

        $period = AcademicPeriod::factory()->forSlot(2020, 1, 10)->create();
        // Term 3 has the Integradora requirement in the demo plan.
        $this->seedRegisteredStudent($period, 3, '2024004');

        $service = app(GenerateProjectPeriodsService::class);
        $first = $service->generateForAcademicPeriod($period);
        $second = $service->generateForAcademicPeriod($period);

        $this->assertNotEmpty($first['created']);
        $this->assertNotEmpty($second['existing']);
        $this->assertEmpty($second['created']);

        $specialId = ProjectType::query()->where('code', 'special_project')->value('id');
        $this->assertDatabaseMissing('project_periods', [
            'academic_period_id' => $period->id,
            'project_type_id' => $specialId,
        ]);

        $integrativeId = ProjectType::query()->where('code', 'integrative')->value('id');
        $this->assertDatabaseHas('project_periods', [
            'academic_period_id' => $period->id,
            'project_type_id' => $integrativeId,
            'status' => ProjectPeriodStatus::Draft->value,
        ]);
    }

    public function test_generated_periods_depend_on_the_type_configuration_and_not_on_its_code(): void
    {
        $period = AcademicPeriod::factory()->forSlot(2020, 1, 10)->create();
        $this->seedRegisteredStudent($period, 3, '2024005');

        $type = ProjectType::query()->where('code', 'integrative')->firstOrFail();
        ProjectType::query()->where('code', 'special_project')->delete();
        $type->update(['code' => 'special_project', 'requires_academic_advisor' => false]);
        $service = app(GenerateProjectPeriodsService::class);

        $this->assertEmpty($service->generateForAcademicPeriod($period)['created']);

        $type->update(['requires_academic_advisor' => true]);

        $this->assertCount(1, $service->generateForAcademicPeriod($period)['created']);
        $this->assertDatabaseHas('project_periods', ['project_type_id' => $type->id]);
    }

    public function test_import_csv_accepts_valid_rows_and_rejects_graduated(): void
    {
        $period = AcademicPeriod::factory()->forSlot(2022, 1, 20)->create();
        $profile = $this->seedRegisteredStudent($period, 2, '2024005');

        $csv = "student_number,current_term,academic_period_code\n".
            "2024005,3,{$period->code}\n".
            "9999999,1,{$period->code}\n";

        $service = app(ImportStudentTermsService::class);
        $rows = $service->parseCsv($csv);
        $preview = $service->run(User::factory()->create(), $rows, preview: true);

        $this->assertSame(1, $preview['accepted']);
        $this->assertCount(1, $preview['rejected']);

        $graduated = $this->seedRegisteredStudent($period, 4, '2024999');
        $graduated->update(['academic_status' => AcademicStatus::Graduated]);

        $csvGraduated = "student_number,current_term,academic_period_code,academic_status\n".
            "2024999,5,{$period->code},graduated\n";

        $rowsGraduated = $service->parseCsv($csvGraduated);
        $rejected = $service->run(User::factory()->create(), $rowsGraduated, preview: true);
        $this->assertSame(0, $rejected['accepted']);
        $this->assertNotEmpty($rejected['rejected']);
    }

    public function test_calendar_vista_a_endpoint_returns_cells(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $from = AcademicPeriod::factory()->forSlot(2020, 1, 10)->create();
        AcademicPeriod::factory()->forSlot(2020, 2, 11)->create();
        $this->seedRegisteredStudent($from, 6, '2024010');

        $response = $this->actingAs($director)->getJson(route('academic.calendar.institutional-timeline', [
            'from_sequence' => 10,
            'to_sequence' => 11,
        ]));

        $response->assertOk();
        $response->assertJsonStructure(['cells', 'periods', 'careers', 'students_without_anchor']);
        $this->assertNotEmpty($response->json('cells'));
    }

    public function test_advance_cohort_respects_excluded_student_ids(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2019, 1, 3)->create();
        $destination = AcademicPeriod::factory()->forSlot(2019, 2, 4)->create();
        $included = $this->seedRegisteredStudent($entry, 1, '2024101');
        $excluded = $this->seedRegisteredStudent($entry, 1, '2024102');

        $director = User::factory()->create();
        $director->assignRole('director');
        $service = app(AdvanceCohortTermService::class);

        $result = $service->run($director, [
            'destination_academic_period_id' => $destination->id,
            'mode' => AdvanceCohortTermService::MODE_ADVANCE,
            'career_ids' => [$included->career_id],
            'excluded_student_ids' => [$excluded->id],
        ], preview: false);

        $this->assertSame(1, $result['processed']);
        $excludedRow = collect($result['rows'])->firstWhere('student_profile_id', $excluded->id);
        $this->assertNotNull($excludedRow);
        $this->assertSame('skip_excluded', $excludedRow['action']);

        $included->refresh();
        $excluded->refresh();
        $this->assertSame(2, $included->current_term);
        $this->assertSame(1, $excluded->current_term);
        $this->assertSame($destination->id, $included->term_academic_period_id);
        $this->assertSame($entry->id, $excluded->term_academic_period_id);
    }

    public function test_http_cohort_advance_requires_permission(): void
    {
        $student = User::factory()->create();
        $student->assignRole('student');

        $this->actingAs($student)
            ->get(route('academic.cohort-advance.index'))
            ->assertForbidden();
    }

    public function test_http_student_terms_page_exposes_overview_and_run_wizard_for_director(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $this->actingAs($director)
            ->get(route('academic.cohort-advance.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/academic/cohort-advance')
                ->where('canAdvance', true)
                ->where('canImport', true)
                ->has('overview'));

        $this->actingAs($director)
            ->get(route('academic.cohort-advance.run'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/academic/cohort-advance-run')
                ->where('canAdvance', true)
                ->where('canImport', true)
                ->where('initialTab', 'cohort')
                ->has('entryGenerations'));
    }

    public function test_http_term_import_preview_with_csv(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $period = AcademicPeriod::factory()->forSlot(2023, 1, 25)->create();
        $this->seedRegisteredStudent($period, 1, '2024020');

        $csv = "student_number,current_term,academic_period_code\n2024020,2,{$period->code}";
        $file = UploadedFile::fake()->createWithContent('terms.csv', $csv);

        $this->actingAs($director)
            ->postJson(route('academic.term-import.preview'), ['file' => $file])
            ->assertOk()
            ->assertJsonPath('accepted', 1);
    }

    private function seedRegisteredStudent(AcademicPeriod $entry, int $term, string $studentNumber): StudentProfile
    {
        $user = User::factory()->student()->create();
        $ticId = $this->careerId('TIC');

        $profile = StudentProfile::query()->create([
            'user_id' => $user->id,
            'career_id' => $ticId,
            'student_number' => $studentNumber,
            'academic_status' => AcademicStatus::Active,
        ]);

        app(\App\Services\Academic\StudentLifecycle::class)->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => $term,
        ]);

        return $profile->fresh();
    }
}