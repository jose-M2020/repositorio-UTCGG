<?php

namespace Tests\Feature\Users;

use App\Models\User;
use App\Services\Users\UserShow\UserShowPresenter;
use App\Support\UserRoles;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserShowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    public function test_admin_sees_academic_tabs_on_student_show(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $student = User::factory()->student()->create();

        $this->actingAs($admin)
            ->get(route('users.show', $student))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/show')
                ->where('activeTab', UserShowPresenter::TAB_SUMMARY)
                ->where('user.id', $student->id)
                ->where('user.user_type', 'academic')
                ->has('tabs', 4)
                ->where('tabs.0.id', UserShowPresenter::TAB_SUMMARY)
                ->where('tabs.1.id', UserShowPresenter::TAB_TRAJECTORY)
                ->where('tabs.2.id', UserShowPresenter::TAB_PROJECTS)
                ->where('tabs.3.id', UserShowPresenter::TAB_ACCOUNT)
                ->has('user.student_profile'));
    }

    public function test_invalid_tab_falls_back_to_summary(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $student = User::factory()->student()->create();

        $this->actingAs($admin)
            ->get(route('users.show', ['user' => $student, 'tab' => 'advising']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('activeTab', UserShowPresenter::TAB_SUMMARY));
    }

    public function test_workforce_show_exposes_careers_and_advising_tabs(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $teacher = User::factory()->teacher()->create();

        $this->actingAs($admin)
            ->get(route('users.show', $teacher))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('user.user_type', 'workforce')
                ->has('tabs', 4)
                ->where('tabs.1.id', UserShowPresenter::TAB_CAREERS)
                ->where('tabs.2.id', UserShowPresenter::TAB_ADVISING)
                ->has('user.teacher_profile'));
    }

    public function test_staff_show_only_has_summary_and_account_tabs(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $staff = User::factory()->staff()->create();

        $this->actingAs($admin)
            ->get(route('users.show', $staff))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('user.user_type', 'staff')
                ->has('tabs', 2)
                ->where('tabs.0.id', UserShowPresenter::TAB_SUMMARY)
                ->where('tabs.1.id', UserShowPresenter::TAB_ACCOUNT)
                ->has('user.staff_profile'));
    }
}
