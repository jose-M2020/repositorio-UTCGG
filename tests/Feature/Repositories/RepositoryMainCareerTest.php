<?php

namespace Tests\Feature\Repositories;

use App\Enums\AdvisorRole;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\RepositoryCareer;
use App\Models\StudentProfile;
use App\Models\User;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** REP-R21/R22: career changes must keep the team and its advisors valid. */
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
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'integrative')->value('id'),
        ]);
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

    /**
     * @param  list<string>  $careerCodes
     */
    private function advisorIn(Repository $repository, array $careerCodes, AdvisorRole $role = AdvisorRole::Primary): User
    {
        $advisor = User::factory()->teacher()->create();
        foreach ($careerCodes as $code) {
            $this->seedTeacherCareer($advisor, $code);
        }
        RepositoryAdvisor::factory()->create([
            'repository_id' => $repository->id,
            'user_id' => $advisor->id,
            'role' => $role->value,
        ]);

        return $advisor;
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

    public function test_main_career_change_is_blocked_when_an_active_advisor_is_outside_it(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->advisorIn($repository, ['TIC'], AdvisorRole::CoAdvisor);

        $this->actingAs($this->admin())
            ->put(route('repositories.update', $repository), ['career' => 'MM'])
            ->assertSessionHasErrors('career');

        $this->assertSame($this->careerId('TIC'), (int) $repository->fresh()->career_id);
    }

    public function test_main_career_can_change_when_advisors_also_belong_to_it(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->advisorIn($repository, ['TIC', 'MM']);
        RepositoryAdvisor::factory()->released()->create(['repository_id' => $repository->id]);

        $this->actingAs($this->admin())
            ->put(route('repositories.update', $repository), ['career' => 'MM'])
            ->assertSessionHasNoErrors();

        $this->assertSame($this->careerId('MM'), (int) $repository->fresh()->career_id);
    }

    public function test_additional_career_cannot_be_removed_while_members_need_it(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->memberIn($repository, 'ER');
        $link = RepositoryCareer::query()->where('repository_id', $repository->id)->firstOrFail();

        $this->actingAs($this->admin())
            ->delete(route('repositories.careers.destroy', [$repository, $link->id]))
            ->assertSessionHasErrors('remove_career');

        $this->assertTrue($repository->additionalCareers()->exists());
    }

    public function test_additional_career_can_be_removed_when_no_member_needs_it(): void
    {
        $repository = $this->ticRepositoryWithEr();
        $this->memberIn($repository, 'TIC');
        $link = RepositoryCareer::query()->where('repository_id', $repository->id)->firstOrFail();

        $this->actingAs($this->admin())
            ->delete(route('repositories.careers.destroy', [$repository, $link->id]))
            ->assertSessionHasNoErrors();

        $this->assertFalse($repository->additionalCareers()->exists());
    }
}
