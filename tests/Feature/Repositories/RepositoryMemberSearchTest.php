<?php

namespace Tests\Feature\Repositories;

use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\StudentProfile;
use App\Models\User;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RepositoryMemberSearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    private function studentIn(string $careerCode, string $firstName): User
    {
        $student = User::factory()->student()->create(['first_name' => $firstName]);
        $student->assignRole('student');
        StudentProfile::factory()
            ->forCareer($this->careerId($careerCode))
            ->create(['user_id' => $student->id]);

        return $student;
    }

    private function ticRepositoryWithEr(): Repository
    {
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'integrative')->value('id'),
        ]);
        $repository->additionalCareers()->attach($this->careerId('ER'));

        return $repository;
    }

    public function test_repository_search_lists_students_of_main_and_additional_careers_only(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $repository = $this->ticRepositoryWithEr();

        $tic = $this->studentIn('TIC', 'Alumno');
        $er = $this->studentIn('ER', 'Alumno');
        $mm = $this->studentIn('MM', 'Alumno');
        $member = $this->studentIn('TIC', 'Alumno');
        $repository->users()->attach($member->id);
        $teacher = User::factory()->teacher()->create(['first_name' => 'Alumno']);
        $teacher->assignRole('teacher');

        $ids = $this->actingAs($admin)
            ->getJson(route('users.search', ['repository' => $repository->slug, 'query' => 'Alumno', 'role' => 'teacher', 'per_page' => 20]))
            ->assertOk()
            ->assertJsonPath('per_page', 20)
            ->json('data.*.id');

        $this->assertEqualsCanonicalizing([$tic->id, $er->id], $ids);
        $this->assertNotContains($mm->id, $ids);
        $this->assertNotContains($member->id, $ids);
        $this->assertNotContains($teacher->id, $ids);
    }

    public function test_repository_search_finds_members_by_full_name_in_any_order(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $repository = $this->ticRepositoryWithEr();
        $ana = $this->studentIn('TIC', 'Ana');
        $ana->update(['last_name' => 'Lopez', 'second_last_name' => 'Garcia', 'email' => 'ana@example.com']);
        $this->studentIn('TIC', 'Ana')->update(['last_name' => 'Ruiz', 'second_last_name' => null, 'email' => 'ruiz@example.com']);
        $this->actingAs($admin);

        foreach (['Ana Lopez', 'garcia  ana'] as $search) {
            $ids = $this->getJson(route('users.search', ['repository' => $repository->slug, 'query' => $search]))
                ->assertOk()
                ->json('data.*.id');

            $this->assertSame([$ana->id], $ids, $search);
        }
    }

    public function test_member_can_add_student_of_additional_career_but_not_of_other_career(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole('teacher');
        $repository = $this->ticRepositoryWithEr();
        $repository->users()->attach($owner->id);

        $er = $this->studentIn('ER', 'Ana');
        $mm = $this->studentIn('MM', 'Luis');

        $this->actingAs($owner)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$mm->id]])
            ->assertSessionHasErrors('user_ids');
        $this->assertFalse($repository->users()->whereKey($mm->id)->exists());

        $this->actingAs($owner)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$er->id]])
            ->assertRedirect(route('repositories.account.show', $repository));
        $this->assertTrue($repository->users()->whereKey($er->id)->exists());
    }
}
