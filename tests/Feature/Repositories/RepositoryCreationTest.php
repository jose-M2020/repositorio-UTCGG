<?php

namespace Tests\Feature\Repositories;

use App\Enums\AcademicStatus;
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

/** REP-R23 to REP-R34: where the data of a new repository comes from and who joins it. */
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

    private function academicUserIn(
        string $careerCode = 'TIC',
        ?ProjectPeriod $period = null,
        int $term = 3,
        string $generation = '2025-2028',
    ): User {
        $academicUser = User::factory()->student()->create();
        $academicUser->assignRole('student');
        StudentProfile::factory()
            ->forCareer($this->careerId($careerCode))
            ->create(['user_id' => $academicUser->id, 'generation' => $generation, 'current_term' => $term]);

        if ($period !== null) {
            ProjectPeriodParticipant::query()->create([
                'project_period_id' => $period->id,
                'user_id' => $academicUser->id,
                'career_id' => $this->careerId($careerCode),
                'term_number' => $term,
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
        $this->assertSame($academicUser->id, (int) $repository->lead_user_id);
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
        $this->actingAs($this->teacherIn())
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

    public function test_only_staff_create_a_type_without_periods_with_the_data_of_the_lead(): void
    {
        $lead = $this->academicUserIn('ER');

        $this->actingAs($lead)
            ->post(route('repositories.store'), $this->payload(['project_type' => 'special_project']))
            ->assertSessionHasErrors('project');
        $this->assertSame(0, Repository::query()->count());

        $this->actingAs($this->teacherIn('ER'))
            ->post(route('repositories.store'), $this->payload([
                'project_type' => 'special_project',
                'lead_user_id' => $lead->id,
            ]))
            ->assertSessionHasNoErrors();

        $repository = Repository::query()->sole();
        $this->assertSame($this->careerId('ER'), (int) $repository->career_id);
        $this->assertNull($repository->project_period_id);
        $this->assertSame('2025-2028', $repository->generation);
        $this->assertSame($lead->id, (int) $repository->lead_user_id);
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

    public function test_type_without_periods_and_without_academic_user_takes_manual_career_of_the_teacher(): void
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
                ->has('options.projects', 1)
                ->where('options.projects.0.project_period_id', $period->id)
                ->where('auth.can_create_repository', true));

        $this->actingAs($this->academicUserIn())
            ->get(route('repositories.create'))
            ->assertInertia(fn ($page) => $page
                ->has('options.projects', 0)
                ->where('auth.can_create_repository', false));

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

    public function test_candidates_are_found_by_full_name_in_any_order(): void
    {
        $ana = $this->academicUserIn();
        $ana->update(['first_name' => 'Ana', 'last_name' => 'Lopez', 'second_last_name' => 'Garcia', 'email' => 'ana@example.com']);
        $this->academicUserIn()->update(['first_name' => 'Ana', 'last_name' => 'Ruiz', 'second_last_name' => null, 'email' => 'ruiz@example.com']);
        $this->actingAs($this->teacherIn());

        foreach (['Ana Lopez', 'garcia  ana', 'Lopez ana@example.com'] as $search) {
            $ids = $this->getJson(route('repositories.candidates', ['query' => $search]))
                ->assertOk()
                ->json('data.*.id');

            $this->assertSame([$ana->id], $ids, $search);
        }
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

    public function test_the_create_option_disappears_once_the_period_has_a_project(): void
    {
        $period = $this->periodFor();
        $academicUser = $this->academicUserIn('TIC', $period);

        $this->actingAs($academicUser)
            ->post(route('repositories.store'), $this->payload(['project_period_id' => $period->id]))
            ->assertSessionHasNoErrors();

        $this->actingAs($academicUser)
            ->get(route('repositories.mine'))
            ->assertInertia(fn ($page) => $page->where('auth.can_create_repository', false));
    }

    public function test_period_teams_need_the_same_term_and_not_the_same_generation(): void
    {
        $period = $this->periodFor();
        $lead = $this->academicUserIn('TIC', $period);
        $delayed = $this->academicUserIn('TIC', $period, 3, '2024-2027');
        $ninth = $this->academicUserIn('TIC', $period, 9);

        $ids = $this->actingAs($lead)
            ->getJson(route('repositories.candidates', ['project_period_id' => $period->id, 'career' => 'TIC']))
            ->json('data.*.id');
        $this->assertSame([$delayed->id], $ids);

        $data = $this->payload(['project_period_id' => $period->id]);
        $this->actingAs($lead)
            ->post(route('repositories.store'), [...$data, 'member_ids' => [$ninth->id]])
            ->assertSessionHasErrors('member_ids');
        $this->actingAs($lead)
            ->post(route('repositories.store'), $data)
            ->assertSessionHasNoErrors();
        $repository = Repository::query()->sole();

        $ids = $this->actingAs($lead)
            ->getJson(route('users.search', ['repository' => $repository->slug]))
            ->json('data.*.id');
        $this->assertSame([$delayed->id], $ids);

        $this->actingAs($lead)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$ninth->id]])
            ->assertSessionHasErrors('user_ids');
        $this->actingAs($lead)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$delayed->id]])
            ->assertSessionHasNoErrors();
    }

    public function test_open_team_takes_any_career_but_only_lead_and_staff_manage_it(): void
    {
        $teacher = $this->teacherIn();
        $lead = $this->academicUserIn();
        $member = $this->academicUserIn('MM', null, 9, '2022-2025');
        $other = $this->academicUserIn('ER', null, 6, '2024-2027');

        $ids = $this->actingAs($teacher)
            ->getJson(route('repositories.candidates', ['open_team' => 1, 'lead_user_id' => $lead->id]))
            ->json('data.*.id');
        $this->assertEqualsCanonicalizing([$member->id, $other->id], $ids);

        $this->actingAs($teacher)
            ->post(route('repositories.store'), $this->payload([
                'project_type' => 'special_project',
                'lead_user_id' => $lead->id,
                'member_ids' => [$member->id],
            ]))
            ->assertSessionHasNoErrors();
        $repository = Repository::query()->sole();

        $this->actingAs($member)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$other->id]])
            ->assertSessionHasErrors('user_ids');
        $this->actingAs($member)
            ->delete(route('repositories.members.destroy', [$repository, $lead]))
            ->assertSessionHasErrors('remove_member');

        $ids = $this->actingAs($lead)
            ->getJson(route('users.search', ['repository' => $repository->slug]))
            ->json('data.*.id');
        $this->assertSame([$other->id], $ids);
        $this->actingAs($lead)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$other->id]])
            ->assertSessionHasNoErrors();
        $this->actingAs($lead)
            ->delete(route('repositories.members.destroy', [$repository, $member]))
            ->assertSessionHasNoErrors();

        $this->actingAs($teacher)
            ->delete(route('repositories.members.destroy', [$repository, $lead]))
            ->assertSessionHasErrors('remove_member');
        $this->assertEqualsCanonicalizing(
            [$teacher->id, $lead->id, $other->id],
            $repository->users()->pluck('users.id')->all(),
        );
    }

    public function test_open_team_with_a_period_takes_any_career_and_term_but_needs_the_enrollment(): void
    {
        ProjectType::query()->where('code', 'integrative')->update(['has_open_team' => true]);
        $period = $this->periodFor();
        $lead = $this->academicUserIn('TIC', $period);
        $member = $this->academicUserIn('MM', $period, 9, '2022-2025');
        $second = $this->academicUserIn('ER', $period, 6);
        $notEnrolled = $this->academicUserIn('TIC');

        $ids = $this->actingAs($lead)
            ->getJson(route('repositories.candidates', ['project_period_id' => $period->id, 'open_team' => 1]))
            ->json('data.*.id');
        $this->assertEqualsCanonicalizing([$member->id, $second->id], $ids);

        $this->actingAs($lead)
            ->post(route('repositories.store'), $this->payload([
                'project_period_id' => $period->id,
                'member_ids' => [$member->id],
            ]))
            ->assertSessionHasNoErrors();
        $repository = Repository::query()->sole();

        $this->actingAs($lead)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$notEnrolled->id]])
            ->assertSessionHasErrors('user_ids');
        $this->actingAs($lead)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$second->id]])
            ->assertSessionHasNoErrors();
    }

    public function test_type_without_periods_and_without_open_team_keeps_the_career_rule(): void
    {
        ProjectType::query()->where('code', 'special_project')->update(['has_open_team' => false]);
        $teacher = $this->teacherIn();
        $lead = $this->academicUserIn();
        $sameCareer = $this->academicUserIn('TIC', null, 9);
        $otherCareer = $this->academicUserIn('MM');
        $data = $this->payload(['project_type' => 'special_project', 'lead_user_id' => $lead->id]);

        $this->actingAs($teacher)
            ->post(route('repositories.store'), [...$data, 'member_ids' => [$otherCareer->id]])
            ->assertSessionHasErrors('member_ids');
        $this->actingAs($teacher)
            ->post(route('repositories.store'), [...$data, 'member_ids' => [$sameCareer->id]])
            ->assertSessionHasNoErrors();
    }

    public function test_changing_to_a_type_without_open_team_names_members_of_other_careers(): void
    {
        $closedType = ProjectType::factory()->create();
        $lead = $this->academicUserIn();
        $member = $this->academicUserIn('MM');
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'special_project')->value('id'),
            'lead_user_id' => $lead->id,
        ]);
        $repository->users()->attach([$lead->id, $member->id]);
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->put(route('repositories.update', $repository), ['project_type' => $closedType->code])
            ->assertSessionHasErrors('project_type');
        $this->assertStringContainsString($member->fullName(), session('errors')->first('project_type'));
    }

    public function test_team_rejects_inactive_academic_users(): void
    {
        $teacher = $this->teacherIn();
        $inactive = $this->academicUserIn();
        $inactive->studentProfile->update(['academic_status' => AcademicStatus::TemporaryLeave]);
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'special_project')->value('id'),
        ]);
        $repository->users()->attach($teacher->id);

        $ids = $this->actingAs($teacher)
            ->getJson(route('users.search', ['repository' => $repository->slug]))
            ->json('data.*.id');
        $this->assertSame([], $ids);

        $this->actingAs($teacher)
            ->post(route('repositories.members.store', $repository), ['user_ids' => [$inactive->id]])
            ->assertSessionHasErrors('user_ids');
    }

    public function test_changing_the_type_is_rejected_when_a_member_breaks_the_new_rules(): void
    {
        $period = $this->periodFor();
        $lead = $this->academicUserIn('TIC', $period);
        $member = $this->academicUserIn('TIC', $period, 9);
        $repository = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'special_project')->value('id'),
            'lead_user_id' => $lead->id,
        ]);
        $repository->users()->attach([$lead->id, $member->id]);
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $data = ['project_type' => 'integrative', 'project_period_id' => $period->id];

        $this->actingAs($admin)
            ->put(route('repositories.update', $repository), ['project_type' => 'integrative'])
            ->assertSessionHasErrors('project_period_id');

        $this->actingAs($admin)
            ->put(route('repositories.update', $repository), $data)
            ->assertSessionHasErrors('project_period_id');
        $this->assertStringContainsString($member->fullName(), session('errors')->first('project_period_id'));

        $repository->users()->detach($member->id);
        $this->actingAs($admin)
            ->put(route('repositories.update', $repository), $data)
            ->assertSessionHasNoErrors();
        $this->assertSame($period->id, (int) $repository->fresh()->project_period_id);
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
