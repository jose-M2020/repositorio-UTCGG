<?php

namespace Tests\Feature\Academic;

use App\Enums\AcademicStatus;
use App\Enums\ParticipantStatus;
use App\Enums\ProjectPeriodStatus;
use App\Models\Curriculum;
use App\Models\CurriculumRequirement;
use App\Models\EducationLevel;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\RepositoryCareer;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\Academic\CurriculumService;
use App\Services\Advisors\PeriodEnrollmentService;
use App\Services\Repositories\RepositoryOriginResolver;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class PlanEnrollmentAndRepositoryPlanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    public function test_enrollment_in_plan_stores_requirement(): void
    {
        [$period, $student, $requirement] = $this->periodWithRequirement(currentTerm: 6, termRequirement: 6);

        $participant = app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id])->first();

        $this->assertSame(6, $participant->term_number);
        $this->assertSame($requirement->id, $participant->curriculum_requirement_id);
        $this->assertNull($participant->override_reason);
    }

    public function test_enrollment_override_requires_reason_when_term_mismatches(): void
    {
        [$period, $student] = $this->periodWithRequirement(currentTerm: 5, termRequirement: 6);

        $this->expectException(ValidationException::class);
        app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id]);
    }

    public function test_enrollment_override_with_reason_succeeds(): void
    {
        [$period, $student] = $this->periodWithRequirement(currentTerm: 5, termRequirement: 6);

        $participant = app(PeriodEnrollmentService::class)->enrollMany(
            $period,
            [$student->id],
            [$student->id => 'Autorizacion de coordinacion'],
        )->first();

        $this->assertSame(5, $participant->term_number);
        $this->assertNull($participant->curriculum_requirement_id);
        $this->assertSame('Autorizacion de coordinacion', $participant->override_reason);
    }

    public function test_requires_term_false_allows_free_enrollment_without_requirement(): void
    {
        $type = ProjectType::query()->where('code', 'special_project')->firstOrFail();
        $type->update(['requires_term' => false]);

        $period = ProjectPeriod::factory()->open()->create([
            'project_type_id' => $type->id,
        ]);

        $student = $this->studentWithCurriculum(currentTerm: 3, projectTypeId: $type->id, withRequirement: false);

        $participant = app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id])->first();

        $this->assertSame(3, $participant->term_number);
        $this->assertNull($participant->curriculum_requirement_id);
        $this->assertNull($participant->override_reason);
    }

    public function test_enrollment_is_blocked_after_the_closing_date(): void
    {
        [$period, $student] = $this->periodWithRequirement(currentTerm: 6, termRequirement: 6);
        $service = app(PeriodEnrollmentService::class);

        $period->update(['enrollment_closes_at' => today()->subDay()]);

        try {
            $service->enrollMany($period, [$student->id]);
            $this->fail('Enrollment should be blocked after the closing date.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('participants', $exception->errors());
        }

        $period->update(['enrollment_closes_at' => today()]);

        $this->assertCount(1, $service->enrollMany($period, [$student->id]));
    }

    public function test_non_active_student_is_rejected(): void
    {
        [$period, $student] = $this->periodWithRequirement(currentTerm: 6, termRequirement: 6);
        $student->studentProfile?->update(['academic_status' => AcademicStatus::TemporaryLeave->value]);

        $this->expectException(ValidationException::class);
        app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id]);
    }

    public function test_repository_academic_period_matches_project_period(): void
    {
        [$period, $student] = $this->periodWithRequirement(currentTerm: 6, termRequirement: 6);
        app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id]);

        $repository = Repository::factory()->create([
            'project_period_id' => $period->id,
            'project_type_id' => $period->project_type_id,
            'career_id' => $student->studentProfile?->career_id,
        ]);

        $this->assertSame((int) $period->academic_period_id, (int) $repository->fresh()->academic_period_id);
    }

    public function test_repository_origin_copies_plan_data_from_the_enrollment(): void
    {
        [$period, $student, $requirement] = $this->periodWithRequirement(currentTerm: 6, termRequirement: 6);
        app(PeriodEnrollmentService::class)->enrollMany($period, [$student->id]);

        $origin = app(RepositoryOriginResolver::class)->fromEnrollment($period, $student);

        $this->assertSame($requirement->id, $origin->curriculumRequirementId);
        $this->assertSame(6, $origin->termNumber);
        $this->assertSame(
            (int) EducationLevel::query()->where('code', 'TSU')->value('id'),
            $origin->educationLevelId,
        );
    }

    public function test_repository_careers_cannot_duplicate_primary(): void
    {
        $repository = Repository::factory()->create(['career_id' => $this->careerId('TIC')]);

        $this->expectException(ValidationException::class);
        RepositoryCareer::query()->create([
            'repository_id' => $repository->id,
            'career_id' => $repository->career_id,
        ]);
    }

    /**
     * @return array{0: ProjectPeriod, 1: User, 2?: CurriculumRequirement}
     */
    private function periodWithRequirement(int $currentTerm, int $termRequirement): array
    {
        $type = ProjectType::query()->where('code', 'integrative')->firstOrFail();
        $period = ProjectPeriod::factory()->open()->create([
            'project_type_id' => $type->id,
        ]);

        $student = $this->studentWithCurriculum($currentTerm, $type->id, true, $termRequirement);
        $requirement = CurriculumRequirement::query()
            ->where('project_type_id', $type->id)
            ->where('term_number', $termRequirement)
            ->firstOrFail();

        ProjectPeriodParticipant::query()->where('project_period_id', $period->id)->delete();

        return [$period, $student, $requirement];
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