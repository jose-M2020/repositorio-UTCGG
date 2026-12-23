<?php

namespace Tests\Feature\Repositories;

use App\Enums\ParticipantStatus;
use App\Enums\UserType;
use App\Models\ProjectPeriod;
use App\Models\ProjectPeriodParticipant;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\Role;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\Repositories\RepositoryCreateOptions;
use App\Support\Permissions;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** REP-R23 to REP-R29: where the data of a new repository comes from. */
class RepositoryCreationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    private function periodFor(string $typeCode = 'integrative'): ProjectPeriod
    {
        return ProjectPeriod::factory()->open()->create([
            'project_type_id' => ProjectType::query()->where('code', $typeCode)->value('id'),
        ]);
    }

    private function academicUserIn(string $careerCode = 'TIC', ?ProjectPeriod $period = null): User
    {
        $academicUser = User::factory()->student()->create();
        $academicUser->assignRole('student');
        StudentProfile::factory()
            ->forCareer($this->careerId($careerCode))
            ->create(['user_id' => $academicUser->id, 'generation' => '2025-2028']);

        if ($period !== null) {
            ProjectPeriodParticipant::query()->create([
                'project_period_id' => $period->id,
                'user_id' => $academicUser->id,
                'career_id' => $this->careerId($careerCode),
                'status' => ParticipantStatus::Enrolled->value,
            ]);
        }

        return $academicUser;
    }

    private function teacherIn(string $careerCode = 'TIC'): User
    {
        $teacher = User::factory()->teacher()->create();
        $teacher->assignRole('teacher');
        $this->seedTeacherCareer($teacher, $careerCode);

        return $teacher;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function payload(array $data): array
    {
        return [
            'title' => 'Repo nuevo',
            'description' => 'Descripción',
            'keywords' => 'laravel, inertia',
            ...$data,
        ];
    }

    public function test_academic_user_repository_copies_the_enrollment_and_ignores_sent_fields(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);

        $this->actingAs($academicUser)
            ->post(route('repositories.store'), $this->payload([
                'project_period_id' => $period->id,
                'project_type' => 'internship',
                'career' => 'MM',
                'generation' => '1999',
                'visibility' => 'public',
            ]))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertSame($this->careerId('TIC'), (int) $repository->career_id);
        $this->assertSame((int) $period->project_type_id, (int) $repository->project_type_id);
        $this->assertSame((int) $period->academic_period_id, (int) $repository->academic_period_id);
        $this->assertSame('2025-2028', $repository->generation);
        $this->assertFalse($repository->is_public);
        $this->assertTrue($repository->users()->whereKey($academicUser->id)->exists());
    }

    public function test_academic_user_without_enrollment_cannot_create_in_the_period(): void
    {
        $period = $this->periodFor();

        $this->actingAs($this->academicUserIn())
            ->post(route('repositories.store'), $this->payload(['project_period_id' => $period->id]))
            ->assertSessionHasErrors('project');

        $this->assertSame(0, Repository::query()->count());
    }

    public function test_type_with_period_cannot_be_created_without_one(): void
    {
        $this->actingAs($this->academicUserIn())
            ->post(route('repositories.store'), $this->payload(['project_type' => 'integrative']))
            ->assertSessionHasErrors('project_period_id');
    }

    public function test_academic_user_can_only_have_one_repository_per_period(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);
        $data = $this->payload(['project_period_id' => $period->id]);

        $this->actingAs($academicUser)->post(route('repositories.store'), $data)->assertSessionHasNoErrors();
        $this->actingAs($academicUser)->post(route('repositories.store'), $data)->assertSessionHasErrors('project');

        $this->assertSame(1, Repository::query()->count());
    }

    public function test_nothing_is_saved_when_a_collaborator_is_not_eligible(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);
        $notEnrolled = $this->academicUserIn('TIC');
        $otherCareer = $this->academicUserIn('MM', $period);

        foreach ([$notEnrolled, $otherCareer] as $collaborator) {
            $this->actingAs($academicUser)
                ->post(route('repositories.store'), $this->payload([
                    'project_period_id' => $period->id,
                    'member_ids' => [$collaborator->id],
                ]))
                ->assertSessionHasErrors('member_ids');
        }

        $this->assertSame(0, Repository::query()->count());
    }

    public function test_academic_user_special_project_uses_the_profile(): void
    {
        $this->actingAs($this->academicUserIn('ER'))
            ->post(route('repositories.store'), $this->payload(['project_type' => 'special_project']))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertSame($this->careerId('ER'), (int) $repository->career_id);
        $this->assertNull($repository->project_period_id);
        $this->assertSame('2025-2028', $repository->generation);
    }

    public function test_teacher_creates_from_an_enrolled_academic_user_and_stays_as_responsible(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);
        $teacher = $this->teacherIn();

        $this->actingAs($teacher)
            ->post(route('repositories.store'), $this->payload([
                'project_period_id' => $period->id,
                'lead_user_id' => $academicUser->id,
            ]))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertSame('2025-2028', $repository->generation);
        $this->assertEqualsCanonicalizing(
            [$teacher->id, $academicUser->id],
            $repository->users()->pluck('users.id')->all(),
        );

        $this->actingAs($academicUser)
            ->delete(route('repositories.members.destroy', [$repository, $teacher]))
            ->assertSessionHasErrors('remove_member');
        $this->assertTrue($repository->users()->whereKey($teacher->id)->exists());
    }

    public function test_staff_need_a_academic_user_when_the_type_has_periods(): void
    {
        $period = $this->periodFor();

        $this->actingAs($this->teacherIn())
            ->post(route('repositories.store'), $this->payload(['project_period_id' => $period->id]))
            ->assertSessionHasErrors('lead_user_id');
    }

    public function test_special_project_without_academic_user_takes_manual_career_of_the_teacher(): void
    {
        $teacher = $this->teacherIn('TIC');

        $this->actingAs($teacher)
            ->post(route('repositories.store'), $this->payload(['project_type' => 'special_project', 'career' => 'MM']))
            ->assertSessionHasErrors('career');

        $this->actingAs($teacher)
            ->post(route('repositories.store'), $this->payload(['project_type' => 'special_project', 'career' => 'TIC']))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertNull($repository->generation);
        $this->assertNull($repository->education_level_id);
    }

    public function test_admin_can_use_any_career_without_academic_user(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->post(route('repositories.store'), $this->payload([
                'project_type' => 'special_project',
                'career' => 'MM',
                'academic_degree' => 'TSU',
            ]))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertSame($this->careerId('MM'), (int) $repository->career_id);
        $this->assertNotNull($repository->education_level_id);
    }

    public function test_create_page_offers_the_projects_of_each_user(): void
    {
        $period = $this->periodFor();

        $this->actingAs($this->academicUserIn('TIC', $period))
            ->get(route('repositories.create'))
            ->assertInertia(fn ($page) => $page
                ->where('options.mode', RepositoryCreateOptions::MODE_ACADEMIC)
                ->has('options.projects', 2)
                ->where('options.projects.0.project_period_id', $period->id)
                ->where('options.projects.1.project_type', 'special_project'));

        $this->actingAs($this->teacherIn())
            ->get(route('repositories.create'))
            ->assertInertia(fn ($page) => $page
                ->where('options.mode', 'staff')
                ->has('options.periods', 1)
                ->has('options.careers', 1));
    }

    public function test_academic_user_rules_depend_on_the_user_type_and_not_on_the_role(): void
    {
        $role = Role::query()->create([
            'name' => 'becario',
            'label' => 'Becario',
            'guard_name' => 'web',
            'user_type' => UserType::Academic,
        ]);
        $role->givePermissionTo(Permissions::REPOSITORIES_CREATE);
        $period = $this->periodFor();
        $creator = $this->academicUserIn('TIC', $period);
        $collaborator = $this->academicUserIn('TIC', $period);
        $creator->syncRoles([$role]);
        $collaborator->syncRoles([$role]);

        $this->actingAs($creator)
            ->get(route('repositories.create'))
            ->assertInertia(fn ($page) => $page->where('options.mode', RepositoryCreateOptions::MODE_ACADEMIC));

        $this->actingAs($creator)
            ->post(route('repositories.store'), $this->payload([
                'project_period_id' => $period->id,
                'member_ids' => [$collaborator->id],
            ]))
            ->assertSessionHasNoErrors();

        $this->assertSame(2, Repository::query()->sole()->users()->count());
    }

    public function test_candidates_are_enrolled_academic_users_without_a_project_in_the_period(): void
    {
        $period = $this->periodFor();
        $available = $this->academicUserIn('TIC', $period);
        $busy = $this->academicUserIn('TIC', $period);
        $this->academicUserIn('TIC');
        $this->academicUserIn('MM', $period);
        Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => $period->project_type_id,
            'project_period_id' => $period->id,
        ])->users()->attach($busy->id);

        $ids = $this->actingAs($this->teacherIn())
            ->getJson(route('repositories.candidates', ['project_period_id' => $period->id]))
            ->assertOk()
            ->json('data.*.id');

        $this->assertSame([$available->id], $ids);
    }

    public function test_team_only_accepts_academic_users_enrolled_in_the_period(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => $period->project_type_id,
            'project_period_id' => $period->id,
        ]);
        $repository->users()->attach($academicUser->id);

        $this->actingAs($academicUser)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$this->academicUserIn('TIC')->id]])
            ->assertSessionHasErrors('user_ids');

        $enrolled = $this->academicUserIn('TIC', $period);
        $this->actingAs($academicUser)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$enrolled->id]])
            ->assertSessionHasNoErrors();
        $this->assertTrue($repository->users()->whereKey($enrolled->id)->exists());
    }

    public function test_only_an_admin_can_change_the_academic_data(): void
    {
        $academicUser = $this->academicUserIn();
        $repository = Repository::factory()->create(['career_id' => $this->careerId('TIC'), 'generation' => '2020']);
        $repository->users()->attach($academicUser->id);
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($academicUser)
            ->put(route('repositories.update', $repository), ['generation' => '2021'])
            ->assertSessionHasErrors('generation');
        $this->assertSame('2020', $repository->fresh()->generation);

        $this->actingAs($admin)
            ->put(route('repositories.update', $repository), ['generation' => '2021'])
            ->assertSessionHasNoErrors();
        $this->assertSame('2021', $repository->fresh()->generation);
    }
}
