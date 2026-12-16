<?php

namespace Tests\Feature\Academic;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\CurriculumStage;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Models\User;
use Database\Seeders\Institution\CareerSeeder;
use Database\Seeders\Institution\EducationLevelSeeder;
use Database\Seeders\Foundation\PermissionsSeeder;
use Database\Seeders\Institution\ProjectTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurriculumManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([
            CareerSeeder::class,
            EducationLevelSeeder::class,
            ProjectTypeSeeder::class,
            PermissionsSeeder::class,
        ]);
    }

    public function test_director_can_create_curriculum_stage_and_requirement_for_career(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan 2026',
                'is_active' => true,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan 2026')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $this->actingAs($director)
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 4,
                'is_mandatory' => true,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $this->assertDatabaseHas('curriculum_requirements', [
            'curriculum_id' => $curriculum->id,
            'project_type_id' => $integrative->id,
            'term_number' => 4,
        ]);
    }

    public function test_continuous_term_numbering_across_stages(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $engineering = EducationLevel::query()->where('code', 'engineering')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan continuo',
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan continuo')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $engineering->id,
                'total_terms' => 6,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $tsuStage = CurriculumStage::query()
            ->where('curriculum_id', $curriculum->id)
            ->where('education_level_id', $tsu->id)
            ->firstOrFail();
        $engineeringStage = CurriculumStage::query()
            ->where('curriculum_id', $curriculum->id)
            ->where('education_level_id', $engineering->id)
            ->firstOrFail();

        $this->assertSame(1, $tsuStage->first_term_number);
        $this->assertSame(6, $tsuStage->last_term_number);
        $this->assertSame(7, $engineeringStage->first_term_number);
        $this->assertSame(12, $engineeringStage->last_term_number);
    }

    public function test_rejects_duplicate_education_level_on_same_plan(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan duplicado',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan duplicado')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ])
            ->assertSessionHasErrors('education_level_id');
    }

    public function test_rejects_requirement_term_outside_plan_range(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan requisito',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan requisito')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 7,
                'is_mandatory' => true,
            ])
            ->assertSessionHasErrors('term_number');
    }

    public function test_rejects_deleting_stage_when_requirements_exist_in_its_term_range(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $engineering = EducationLevel::query()->where('code', 'engineering')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan con requisitos',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan con requisitos')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $engineering->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 7,
                'is_mandatory' => true,
            ]);

        $engineeringStage = CurriculumStage::query()
            ->where('curriculum_id', $curriculum->id)
            ->where('education_level_id', $engineering->id)
            ->firstOrFail();

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->delete(route('careers.curricula.stages.destroy', [$career, $curriculum, $engineeringStage]))
            ->assertRedirect(route('careers.curricula.index', $career))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('curriculum_stages', [
            'id' => $engineeringStage->id,
        ]);
        $this->assertDatabaseHas('curriculum_requirements', [
            'curriculum_id' => $curriculum->id,
            'term_number' => 7,
        ]);
    }

    public function test_rejects_deleting_earlier_stage_when_later_requirements_would_leave_the_plan(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $engineering = EducationLevel::query()->where('code', 'engineering')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan etapa previa',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan etapa previa')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $engineering->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 7,
                'is_mandatory' => true,
            ]);

        $tsuStage = CurriculumStage::query()
            ->where('curriculum_id', $curriculum->id)
            ->where('education_level_id', $tsu->id)
            ->firstOrFail();

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->delete(route('careers.curricula.stages.destroy', [$career, $curriculum, $tsuStage]))
            ->assertRedirect(route('careers.curricula.index', $career))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('curriculum_stages', [
            'id' => $tsuStage->id,
        ]);
    }

    public function test_rejects_shrinking_stage_when_requirements_exist_in_cut_terms(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan shrink',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan shrink')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 6,
                'is_mandatory' => true,
            ]);

        $tsuStage = CurriculumStage::query()
            ->where('curriculum_id', $curriculum->id)
            ->where('education_level_id', $tsu->id)
            ->firstOrFail();

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->put(route('careers.curricula.stages.update', [$career, $curriculum, $tsuStage]), [
                'total_terms' => 4,
            ])
            ->assertSessionHasErrors('total_terms');

        $this->assertSame(6, $tsuStage->fresh()->total_terms);
    }

    public function test_rejects_duplicate_requirement_for_same_type_and_term(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $career = Career::query()->where('code', 'TIC')->firstOrFail();
        $tsu = EducationLevel::query()->where('code', 'TSU')->firstOrFail();
        $integrative = ProjectType::query()->where('code', 'integrative')->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.store', $career), [
                'name' => 'Plan unique req',
            ]);

        $curriculum = Curriculum::query()
            ->where('career_id', $career->id)
            ->where('name', 'Plan unique req')
            ->firstOrFail();

        $this->actingAs($director)
            ->post(route('careers.curricula.stages.store', [$career, $curriculum]), [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
            ]);

        $this->actingAs($director)
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 4,
                'is_mandatory' => true,
            ])
            ->assertRedirect(route('careers.curricula.index', $career));

        $this->actingAs($director)
            ->from(route('careers.curricula.index', $career))
            ->post(route('careers.curricula.requirements.store', [$career, $curriculum]), [
                'project_type_id' => $integrative->id,
                'term_number' => 4,
                'is_mandatory' => true,
            ])
            ->assertSessionHasErrors('term_number');
    }
}