<?php

namespace Tests\Feature\Academic;

use App\Enums\AcademicPeriodStatus;
use App\Enums\AcademicStatus;
use App\Enums\StudentStageStatus;
use App\Enums\StudentTermChangeReason;
use App\Enums\UserType;
use App\Models\AcademicPeriod;
use App\Models\Curriculum;
use App\Models\StudentProfile;
use App\Models\StudentStageRecord;
use App\Models\User;
use App\Services\Academic\StudentLifecycle;
use Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class StudentLifecycleTest extends TestCase
{
    use RefreshDatabase;

    private StudentLifecycle $lifecycle;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
        $this->seed(DevelopmentCurriculumSeeder::class);

        Curriculum::query()
            ->where('name', 'Plan ejemplo 2022')
            ->update(['applies_from' => '2018-01-01']);

        $this->lifecycle = app(StudentLifecycle::class);
    }

    public function test_register_student_sets_curriculum_stage_and_generation(): void
    {
        $period = AcademicPeriod::factory()->forSlot(2018, 3, 1)->create();
        $ticId = $this->careerId('TIC');

        $student = User::factory()->student()->create(['user_type' => UserType::Academic]);
        $profile = StudentProfile::query()->create([
            'user_id' => $student->id,
            'career_id' => $ticId,
            'academic_status' => AcademicStatus::Active,
        ]);

        $registered = $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $period->id,
            'current_term' => 1,
        ]);

        $this->assertNotNull($registered->curriculum_id);
        $this->assertSame('2018-2022', $registered->generation);
        $this->assertSame(1, $registered->current_term);
        $this->assertSame($period->id, $registered->entry_academic_period_id);
        $this->assertSame($period->id, $registered->term_academic_period_id);

        $this->assertDatabaseHas('student_stage_records', [
            'student_profile_id' => $registered->id,
            'status' => StudentStageStatus::InProgress->value,
        ]);
    }

    public function test_register_student_already_advanced_keeps_entry_generation_and_anchors_to_current_period(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2024, 3, 1)->create();
        $current = AcademicPeriod::factory()->forSlot(2026, 3, 7)->create([
            'status' => AcademicPeriodStatus::Current,
        ]);

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create(['user_type' => UserType::Academic])->id,
            'career_id' => $this->careerId('TIC'),
            'academic_status' => AcademicStatus::Active,
        ]);

        $registered = $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => 7,
        ]);

        $this->assertSame('2024-2028', $registered->generation);
        $this->assertSame(7, $registered->current_term);
        $this->assertSame($entry->id, $registered->entry_academic_period_id);
        $this->assertSame($current->id, $registered->term_academic_period_id);
    }

    public function test_register_student_entering_engineering_counts_generation_from_that_stage(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2024, 3, 1)->create();
        $engineering = Curriculum::query()->where('name', 'Plan ejemplo 2022')->firstOrFail()
            ->stages()->reorder('position', 'desc')->firstOrFail();

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create(['user_type' => UserType::Academic])->id,
            'career_id' => $this->careerId('TIC'),
            'academic_status' => AcademicStatus::Active,
        ]);

        $registered = $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'education_level_id' => $engineering->education_level_id,
        ]);

        $this->assertSame('2024-2026', $registered->generation);
        $this->assertSame(7, $registered->current_term);
        $this->assertSame($entry->id, $registered->term_academic_period_id);
    }

    public function test_graduate_stage_freezes_term(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2018, 3, 1)->create();
        $graduatePeriod = AcademicPeriod::factory()->forSlot(2020, 3, 2)->create();
        $ticId = $this->careerId('TIC');

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create()->id,
            'career_id' => $ticId,
            'academic_status' => AcademicStatus::Active,
        ]);

        $profile = $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => 6,
        ]);

        $this->lifecycle->graduateStage($profile->fresh(), $graduatePeriod);

        $profile->refresh();
        $this->assertSame(6, $profile->current_term);
        $this->assertSame(AcademicStatus::Graduated, $profile->academic_status);

        $this->expectException(ValidationException::class);
        $this->lifecycle->advanceTerm(
            $profile,
            7,
            $graduatePeriod,
            StudentTermChangeReason::CohortAdvance,
        );
    }

    public function test_resume_student_after_graduate_opens_next_stage_at_first_term(): void
    {
        $entry = AcademicPeriod::factory()->forSlot(2018, 3, 1)->create();
        $graduatePeriod = AcademicPeriod::factory()->forSlot(2020, 3, 2)->create();
        $resumePeriod = AcademicPeriod::factory()->forSlot(2021, 1, 3)->create();
        $ticId = $this->careerId('TIC');

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create()->id,
            'career_id' => $ticId,
            'academic_status' => AcademicStatus::Active,
        ]);

        $profile = $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => 6,
        ]);

        $this->lifecycle->graduateStage($profile->fresh(), $graduatePeriod);
        $resumed = $this->lifecycle->resumeStudent($profile->fresh(), $resumePeriod);

        $this->assertSame(7, $resumed->current_term);
        $this->assertSame(AcademicStatus::Active, $resumed->academic_status);
        $this->assertSame($resumePeriod->id, $resumed->term_academic_period_id);

        $inProgressCount = StudentStageRecord::query()
            ->where('student_profile_id', $resumed->id)
            ->where('status', StudentStageStatus::InProgress)
            ->count();

        $this->assertSame(1, $inProgressCount);
    }

    public function test_only_one_in_progress_stage_record_after_register(): void
    {
        $period = AcademicPeriod::factory()->forSlot(2022, 1, 1)->create();
        $ticId = $this->careerId('TIC');

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create()->id,
            'career_id' => $ticId,
        ]);

        $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $period->id,
        ]);

        $count = StudentStageRecord::query()
            ->where('student_profile_id', $profile->id)
            ->where('status', StudentStageStatus::InProgress)
            ->count();

        $this->assertSame(1, $count);
    }

    public function test_register_student_fails_when_no_entry_period_exists(): void
    {
        $ticId = $this->careerId('TIC');
        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create()->id,
            'career_id' => $ticId,
        ]);

        $this->expectException(\Illuminate\Validation\ValidationException::class);

        $this->lifecycle->registerStudent($profile);
    }

    public function test_register_student_fails_when_no_applicable_curriculum_exists(): void
    {
        $period = AcademicPeriod::factory()->forSlot(2015, 1, 1)->create();
        $ticId = $this->careerId('TIC');

        $profile = StudentProfile::query()->create([
            'user_id' => User::factory()->student()->create()->id,
            'career_id' => $ticId,
        ]);

        $this->expectException(\Illuminate\Validation\ValidationException::class);

        $this->lifecycle->registerStudent($profile, null, [
            'entry_academic_period_id' => $period->id,
        ]);
    }
}