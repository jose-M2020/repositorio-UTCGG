<?php

namespace Tests\Feature\Repositories;

use App\Enums\ProjectPeriodStatus;
use App\Models\AcademicPeriod;
use App\Models\Address;
use App\Models\Company;
use App\Models\Curriculum;
use App\Models\CurriculumRequirement;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\RepositoryBusinessAdvisor;
use App\Models\User;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RepositoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    private function openPeriodFor(string $projectTypeCode): ProjectPeriod
    {
        $projectType = ProjectType::query()->where('code', $projectTypeCode)->firstOrFail();

        return ProjectPeriod::factory()->open()->create([
            'project_type_id' => $projectType->id,
            'status' => ProjectPeriodStatus::Open->value,
            'name' => "Periodo {$projectTypeCode}",
        ]);
    }

    public function test_public_index_lists_only_public_repositories(): void
    {
        Repository::factory()->create(['title' => 'Publico', 'is_public' => true]);
        Repository::factory()->private()->create(['title' => 'Privado']);

        $response = $this->get(route('repositories.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('public/repositories/index')
            ->has('repositories.data', 1)
            ->where('repositories.data.0.title', 'Publico'));
    }

    public function test_private_repository_is_hidden_from_guests(): void
    {
        $repo = Repository::factory()->private()->create();

        $this->get(route('repositories.show', $repo))
            ->assertNotFound();
    }

    public function test_member_can_create_repository_and_becomes_member(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');
        $student = User::factory()->create();
        $student->assignRole('student');
        $period = $this->openPeriodFor('integrative');

        $response = $this->actingAs($user)->post(route('repositories.store'), [
            'title' => 'Repo Test',
            'description' => 'Descripcion de prueba',
            'project_type' => 'integrative',
            'academic_degree' => 'TSU',
            'keywords' => 'laravel, inertia',
            'visibility' => 'private',
            'member_emails' => [$student->email],
            'career' => 'TIC',
            'project_period_id' => $period->id,
            'generation' => '2026',
        ]);

        $repo = Repository::query()->where('title', 'Repo Test')->first();
        $this->assertNotNull($repo);
        $response->assertRedirect(route('repositories.account.show', $repo));
        $this->assertTrue($repo->users()->whereKey($user->id)->exists());
        $this->assertTrue($repo->users()->whereKey($student->id)->exists());
        $this->assertSame($period->id, $repo->project_period_id);
        $this->assertNull($repo->company_id);
        $this->assertDatabaseMissing('repository_business_advisors', [
            'repository_id' => $repo->id,
            'released_at' => null,
        ]);
    }

    public function test_member_can_create_repository_without_extra_members(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');
        $period = $this->openPeriodFor('integrative');

        $response = $this->actingAs($user)->post(route('repositories.store'), [
            'title' => 'Repo Solo',
            'description' => 'Descripcion de prueba',
            'project_type' => 'integrative',
            'academic_degree' => 'TSU',
            'keywords' => 'laravel, inertia',
            'visibility' => 'private',
            'career' => 'TIC',
            'project_period_id' => $period->id,
            'generation' => '2026',
        ]);

        $repo = Repository::query()->where('title', 'Repo Solo')->first();
        $this->assertNotNull($repo);
        $response->assertRedirect(route('repositories.account.show', $repo));
        $this->assertTrue($repo->users()->whereKey($user->id)->exists());
        $this->assertSame(1, $repo->users()->count());
        $this->assertNull($repo->company_id);
        $this->assertDatabaseMissing('repository_business_advisors', [
            'repository_id' => $repo->id,
            'released_at' => null,
        ]);
    }

    public function test_user_with_permission_can_view_create_repository_page(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');

        $this->actingAs($user)
            ->get(route('repositories.create'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/repositories/create')
                ->has('lookups'));
    }

    public function test_non_member_cannot_manage_repository(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole('teacher');

        $intruder = User::factory()->create();
        $intruder->assignRole('teacher');

        $repo = Repository::factory()->private()->create();
        $repo->users()->attach($owner->id);

        $this->actingAs($intruder)
            ->get(route('repositories.account.show', $repo))
            ->assertForbidden();
    }

    public function test_member_can_add_and_remove_student_collaborators(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole('teacher');

        $student = User::factory()->create();
        $student->assignRole('student');

        $teacher = User::factory()->create();
        $teacher->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($owner->id);

        $this->actingAs($owner)
            ->post(route('repositories.members.store', $repo), [
                'user_ids' => [$teacher->id],
            ])
            ->assertSessionHasErrors('user_ids');

        $this->actingAs($owner)
            ->post(route('repositories.members.store', $repo), [
                'user_ids' => [$student->id],
            ])
            ->assertRedirect(route('repositories.account.show', $repo));

        $this->assertTrue($repo->users()->whereKey($student->id)->exists());

        $this->actingAs($owner)
            ->delete(route('repositories.members.destroy', [$repo, $student]))
            ->assertRedirect(route('repositories.account.show', $repo));

        $this->assertFalse($repo->users()->whereKey($student->id)->exists());
    }

    public function test_admin_can_access_any_repository_manage_page(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $repo = Repository::factory()->private()->create();

        $this->actingAs($admin)
            ->get(route('repositories.account.show', $repo))
            ->assertOk();
    }

    public function test_manage_page_includes_business_advisor_history_with_released_ones(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $repo = Repository::factory()->private()->create();

        RepositoryBusinessAdvisor::factory()->create([
            'repository_id' => $repo->id,
            'assigned_at' => now()->subMonth(),
            'released_at' => now()->subWeek(),
        ]);
        $active = RepositoryBusinessAdvisor::factory()->create([
            'repository_id' => $repo->id,
            'assigned_at' => now(),
        ]);

        $this->actingAs($admin)
            ->get(route('repositories.account.show', $repo))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('repository.business_advisor_history', 2)
                ->where('repository.business_advisor_history.0.id', $active->id)
                ->where('repository.business_advisor_history.0.released_at', null)
                ->whereNot('repository.business_advisor_history.1.released_at', null));
    }

    public function test_manage_page_includes_account_details_hidden_on_the_public_page(): void
    {
        $member = User::factory()->create();
        $member->assignRole('teacher');

        $advisor = User::factory()->teacher()->create([
            'email' => 'asesor@example.com',
            'first_name' => 'Ana',
            'last_name' => 'López',
        ]);

        $address = Address::factory()->create([
            'street_line' => 'Calle Conocida 10',
        ]);

        $company = Company::factory()->create([
            'name' => 'Empresa Visible',
            'rfc' => 'XAXX010101000',
            'sector' => 'Software',
            'phone' => '5555555555',
            'email' => 'empresa@example.com',
            'address_id' => $address->id,
        ]);

        $academicPeriod = AcademicPeriod::factory()->create([
            'name' => 'Sep-Dic 2024',
        ]);

        $curriculum = Curriculum::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'name' => 'Plan 2022',
        ]);

        $requirement = CurriculumRequirement::factory()->create([
            'curriculum_id' => $curriculum->id,
            'project_type_id' => ProjectType::query()->where('code', 'integrative')->value('id'),
            'term_number' => 9,
        ]);

        $repo = Repository::factory()->create([
            'career_id' => $this->careerId('TIC'),
            'company_id' => $company->id,
            'academic_period_id' => $academicPeriod->id,
            'project_period_id' => null,
            'curriculum_requirement_id' => $requirement->id,
            'term_number' => 9,
            'is_public' => true,
        ]);
        $repo->users()->attach($member->id);

        RepositoryAdvisor::factory()->create([
            'repository_id' => $repo->id,
            'user_id' => $advisor->id,
            'project_period_id' => ProjectPeriod::factory(),
            'override_reason' => 'Cupo lleno por dirección',
        ]);

        $this->actingAs($member)
            ->get(route('repositories.account.show', $repo))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/repositories/manage')
                ->where('repository.company.rfc', 'XAXX010101000')
                ->where('repository.company.email', 'empresa@example.com')
                ->where('repository.company.sector', 'Software')
                ->where('repository.company.phone', '5555555555')
                ->where('repository.company.address.street_line', 'Calle Conocida 10')
                ->where('repository.curriculum.name', 'Plan 2022')
                ->where('repository.academic_period.name', 'Sep-Dic 2024')
                ->where('repository.active_advisor.email', 'asesor@example.com')
                ->where('repository.active_advisor.override_reason', 'Cupo lleno por dirección'));

        $this->get(route('repositories.show', $repo))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/repositories/show')
                ->where('repository.company.name', 'Empresa Visible')
                ->missing('repository.company.rfc')
                ->missing('repository.company.email')
                ->missing('repository.company.address')
                ->missing('repository.active_advisor.email'));
    }

    public function test_partial_update_keeps_fields_that_were_not_sent(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $repo = Repository::factory()->private()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'internship')->value('id'),
            'generation' => '2024',
        ]);
        $original = $repo->only(['career_id', 'project_type_id', 'education_level_id', 'project_period_id', 'generation']);

        $this->actingAs($admin)
            ->put(route('repositories.update', $repo), [
                'title' => 'Titulo actualizado',
                'description' => 'Descripcion actualizada',
                'keywords' => 'uno, dos',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $repo->refresh();

        $this->assertSame('Titulo actualizado', $repo->title);
        $this->assertSame('Descripcion actualizada', $repo->description);
        $this->assertSame('uno, dos', $repo->keywords);
        $this->assertFalse($repo->is_public);
        $this->assertSame($original, $repo->only(array_keys($original)));
    }

    public function test_general_only_update_ignores_invalid_fields_it_does_not_send(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $period = $this->openPeriodFor('integrative');
        // Legacy data the General section does not edit: a deactivated level
        // and a period that belongs to another project type.
        $repo = Repository::factory()->private()->create([
            'career_id' => $this->careerId('TIC'),
            'project_type_id' => ProjectType::query()->where('code', 'internship')->value('id'),
            'project_period_id' => $period->id,
        ]);
        $repo->educationLevel()->update(['is_active' => false]);
        $original = $repo->only(['education_level_id', 'project_period_id', 'project_type_id']);

        $this->actingAs($admin)
            ->put(route('repositories.update', $repo), [
                'title' => 'Solo general',
                'description' => 'Descripcion',
                'keywords' => 'uno',
                'return_tab' => 'settings',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $repo->refresh();

        $this->assertSame('Solo general', $repo->title);
        $this->assertSame($original, $repo->only(array_keys($original)));
    }
}
