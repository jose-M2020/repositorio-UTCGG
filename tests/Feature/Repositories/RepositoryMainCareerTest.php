<?php

namespace Tests\Feature\Repositories;

use App\Models\Repository;
use App\Models\StudentProfile;
use App\Models\User;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** REP-R21: changing the main career must keep the team valid. */
class RepositoryMainCareerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        return $admin;
    }

    private function ticRepositoryWithEr(): Repository
    {
        $repository = Repository::factory()->create(['career_id' => $this->careerId('TIC')]);
        $repository->additionalCareers()->attach($this->careerId('ER'));

        return $repository;
    }

    private function memberIn(Repository $repository, string $careerCode): User
    {
        $student = User::factory()->student()->create();
        $student->assignRole('student');
        StudentProfile::factory()
            ->forCareer($this->careerId($careerCode))
            ->create(['user_id' => $student->id]);
        $repository->users()->attach($student->id);

        return $student;
    }

    public function test_main_career_cannot_be_one_of_the_additional_careers(): void
    {
        $repository = $this->ticRepositoryWithEr();

        $this->actingAs($this->admin())
            ->put(route('repositories.update', $repository), ['career' => 'ER'])
            ->assertSessionHasErrors('career');

        $this->assertSame($this->careerId('TIC'), (int) $repository->fresh()->career_id);
    }

    public function test_main_career_change_is_blocked_when_members_would_be_left_out(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->memberIn($repository, 'TIC');

        $this->actingAs($this->admin())
            ->put(route('repositories.update', $repository), ['career' => 'MM'])
            ->assertSessionHasErrors('career');

        $this->assertSame($this->careerId('TIC'), (int) $repository->fresh()->career_id);
    }

    public function test_main_career_can_change_when_every_member_stays_allowed(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->memberIn($repository, 'ER');

        $this->actingAs($this->admin())
            ->put(route('repositories.update', $repository), ['career' => 'MM'])
            ->assertSessionHasNoErrors();

        $this->assertSame($this->careerId('MM'), (int) $repository->fresh()->career_id);
    }
}
