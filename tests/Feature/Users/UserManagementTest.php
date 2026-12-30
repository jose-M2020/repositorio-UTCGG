<?php

namespace Tests\Feature\Users;

use App\Enums\AcademicStatus;
use App\Enums\SetPasswordPurpose;
use App\Enums\UserAccountStatus;
use App\Enums\UserType;
use App\Models\User;
use App\Notifications\SetPasswordNotification;
use App\Support\UserRoles;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    public function test_guest_is_redirected_from_users_index(): void
    {
        $this->get(route('users.index'))
            ->assertRedirect(route('login'));
    }

    public function test_user_without_permission_cannot_view_users_index(): void
    {
        $user = User::factory()->create();
        $user->assignRole(UserRoles::STUDENT);

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertForbidden();
    }

    public function test_admin_can_view_users_index(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $other = User::factory()->create(['first_name' => 'Otro']);
        $other->assignRole(UserRoles::STUDENT);

        $this->actingAs($admin)
            ->get(route('users.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->has('users.data', 1)
                ->where('users.data.0.id', $other->id)
                ->where('users.data.0.first_name', 'Otro'));
    }

    public function test_admin_can_create_user_pending_activation_without_password(): void
    {
        $this->seedAcademicRegistration();
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Ana',
            'last_name' => 'Lopez',
            'second_last_name' => 'Garcia',
            'email' => 'ana@example.com',
            'career' => 'TIC',
            'role' => UserRoles::STUDENT,
        ]);

        $response->assertRedirect(route('users.index'));
        $ticCareerId = $this->careerId('TIC');
        $this->assertDatabaseHas('users', [
            'email' => 'ana@example.com',
            'first_name' => 'Ana',
            'last_name' => 'Lopez',
            'second_last_name' => 'Garcia',
            'status' => UserAccountStatus::PendingActivation->value,
            'password' => null,
        ]);
        $this->assertDatabaseHas('student_profiles', [
            'career_id' => $ticCareerId,
        ]);

        $created = User::query()->where('email', 'ana@example.com')->first();
        $this->assertTrue($created?->hasRole(UserRoles::STUDENT));

        Notification::assertSentTo(
            $created,
            SetPasswordNotification::class,
            fn (SetPasswordNotification $notification): bool => $notification->purpose === SetPasswordPurpose::Activation,
        );
    }

    public function test_admin_can_update_user_profile_without_changing_role(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->student()->create([
            'email' => 'old@example.com',
        ]);
        $this->seedStudentCareer($user, 'TIC');
        $user->assignRole(UserRoles::STUDENT);

        $response = $this->actingAs($admin)->put(route('users.update', $user), [
            'first_name' => 'Ana',
            'last_name' => 'Actualizada',
            'second_last_name' => 'Ruiz',
            'email' => 'new@example.com',
            'career' => 'ER',
        ]);

        $response->assertRedirect(route('users.index'));
        $erCareerId = $this->careerId('ER');
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => 'new@example.com',
            'last_name' => 'Actualizada',
            'second_last_name' => 'Ruiz',
        ]);
        $this->assertDatabaseHas('student_profiles', [
            'user_id' => $user->id,
            'career_id' => $erCareerId,
        ]);
        $this->assertTrue($user->fresh()?->hasRole(UserRoles::STUDENT));
    }

    public function test_updating_a_user_only_clears_the_second_last_name_when_it_is_sent_empty(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->staff()->create(['second_last_name' => 'Ruiz']);
        $user->assignRole(UserRoles::ADMIN);

        $data = [
            'first_name' => 'Ana',
            'last_name' => 'Lopez',
            'email' => $user->email,
        ];

        $this->actingAs($admin)
            ->put(route('users.update', $user), $data)
            ->assertSessionHasNoErrors();
        $this->assertSame('Ruiz', $user->fresh()?->second_last_name);

        $this->actingAs($admin)
            ->put(route('users.update', $user), [...$data, 'second_last_name' => ''])
            ->assertSessionHasNoErrors();
        $this->assertNull($user->fresh()?->second_last_name);
    }

    public function test_admin_can_change_user_role_and_keeps_existing_career(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $ticCareerId = $this->careerId('TIC');

        $user = User::factory()->student()->create();
        $this->seedStudentCareer($user, 'TIC');
        $user->assignRole(UserRoles::STUDENT);

        $response = $this->actingAs($admin)->patch(route('users.update-role', $user), [
            'role' => UserRoles::TEACHER,
        ]);

        $response->assertRedirect(route('users.index'));
        $this->assertTrue($user->fresh()?->hasRole(UserRoles::TEACHER));
        $this->assertDatabaseHas('career_assignments', [
            'user_id' => $user->id,
            'career_id' => $ticCareerId,
        ]);
    }

    public function test_admin_change_role_to_admin_clears_career(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->student()->create();
        $this->seedStudentCareer($user, 'TIC');
        $user->assignRole(UserRoles::STUDENT);

        $response = $this->actingAs($admin)->patch(route('users.update-role', $user), [
            'role' => UserRoles::ADMIN,
        ]);

        $response->assertRedirect(route('users.index'));
        $this->assertTrue($user->fresh()?->hasRole(UserRoles::ADMIN));
        $this->assertTrue($user->fresh()?->user_type === UserType::Staff);
    }

    public function test_admin_cannot_assign_career_role_without_existing_career(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->staff()->create();
        $user->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)
            ->from(route('users.index'))
            ->patch(route('users.update-role', $user), [
                'role' => UserRoles::STUDENT,
            ]);

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors(['role']);
        $this->assertTrue($user->fresh()?->hasRole(UserRoles::ADMIN));
    }

    public function test_users_index_includes_role_permissions_preview(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $this->actingAs($admin)
            ->get(route('users.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->has('rolePermissions.'.UserRoles::STUDENT)
                ->has('assignableRoles'));
    }

    public function test_career_director_only_sees_assignable_roles_in_users_filter(): void
    {
        $director = User::factory()->teacher()->create();
        $this->seedCareerDirector($director, 'TIC');
        $director->assignRole(UserRoles::CAREER_DIRECTOR);

        $this->actingAs($director)
            ->get(route('users.index', [
                'role' => [UserRoles::ADMIN, UserRoles::STUDENT],
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('roles', [
                    ['value' => UserRoles::STUDENT, 'label' => 'Alumno'],
                    ['value' => UserRoles::TEACHER, 'label' => 'Docente'],
                ])
                ->where('filters.role', [UserRoles::STUDENT]));
    }

    public function test_admin_can_deactivate_and_activate_user(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->create([
            'status' => UserAccountStatus::Active,
        ]);

        $deactivate = $this->actingAs($admin)->patch(route('users.toggle-active', $user));
        $deactivate->assertRedirect(route('users.index'));
        $this->assertSame(UserAccountStatus::Inactive, $user->fresh()?->status);

        $activate = $this->actingAs($admin)->patch(route('users.toggle-active', $user));
        $activate->assertRedirect(route('users.index'));
        $this->assertSame(UserAccountStatus::Active, $user->fresh()?->status);
    }

    public function test_admin_cannot_deactivate_own_account(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)
            ->from(route('users.index'))
            ->patch(route('users.toggle-active', $admin));

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors(['user']);
        $this->assertSame(UserAccountStatus::Active, $admin->fresh()?->status);
    }

    public function test_admin_cannot_toggle_pending_activation_user(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->pendingActivation()->create();

        $response = $this->actingAs($admin)
            ->from(route('users.index'))
            ->patch(route('users.toggle-active', $user));

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors(['user']);
        $this->assertSame(UserAccountStatus::PendingActivation, $user->fresh()?->status);
    }

    public function test_admin_can_send_password_reset_link(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->create();

        $response = $this->actingAs($admin)->post(route('users.password-link', $user));

        $response->assertRedirect(route('users.index'));
        Notification::assertSentTo(
            $user,
            SetPasswordNotification::class,
            fn (SetPasswordNotification $notification): bool => $notification->purpose === SetPasswordPurpose::Reset,
        );
    }

    public function test_admin_can_resend_activation_link(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->pendingActivation()->create();

        $response = $this->actingAs($admin)->post(route('users.password-link', $user));

        $response->assertRedirect(route('users.index'));
        Notification::assertSentTo(
            $user,
            SetPasswordNotification::class,
            fn (SetPasswordNotification $notification): bool => $notification->purpose === SetPasswordPurpose::Activation,
        );
    }

    public function test_admin_can_delete_user(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $user = User::factory()->create();

        $response = $this->actingAs($admin)->delete(route('users.destroy', $user));

        $response->assertRedirect(route('users.index'));
        $this->assertSoftDeleted('users', ['id' => $user->id]);
    }

    public function test_create_user_validation_errors(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)
            ->from(route('users.index'))
            ->post(route('users.store'), []);

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors([
            'first_name',
            'last_name',
            'email',
            'role',
        ]);
    }

    public function test_admin_can_create_admin_without_career(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Root',
            'last_name' => 'User',
            'email' => 'root@example.com',
            'role' => UserRoles::ADMIN,
        ]);

        $response->assertRedirect(route('users.index'));
        $this->assertDatabaseHas('users', [
            'email' => 'root@example.com',
            'status' => UserAccountStatus::PendingActivation->value,
        ]);
    }

    public function test_career_director_forces_own_career_when_creating_user(): void
    {
        $this->seedAcademicRegistration();
        $ticCareerId = $this->careerId('TIC');

        $director = User::factory()->teacher()->create();
        $this->seedCareerDirector($director, 'TIC');
        $director->assignRole(UserRoles::CAREER_DIRECTOR);

        Notification::fake();

        $response = $this->actingAs($director)->post(route('users.store'), [
            'first_name' => 'Luis',
            'last_name' => 'Perez',
            'email' => 'luis@example.com',
            'career' => 'ER',
            'role' => UserRoles::STUDENT,
            'user_type' => 'academic',
            'academic_status' => 'active',
        ]);

        $response->assertRedirect(route('users.index'));
        $created = User::query()->where('email', 'luis@example.com')->first();
        $this->assertNotNull($created);
        $this->assertDatabaseHas('student_profiles', [
            'user_id' => $created->id,
            'career_id' => $ticCareerId,
        ]);
    }

    public function test_career_director_cannot_assign_admin_role(): void
    {
        $director = User::factory()->teacher()->create();
        $this->seedCareerDirector($director, 'TIC');
        $director->assignRole(UserRoles::CAREER_DIRECTOR);

        $response = $this->actingAs($director)
            ->from(route('users.index'))
            ->post(route('users.store'), [
                'first_name' => 'Hack',
                'last_name' => 'Attempt',
                'email' => 'hack@example.com',
                'role' => UserRoles::ADMIN,
            ]);

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors(['role']);
        $this->assertDatabaseMissing('users', ['email' => 'hack@example.com']);
    }

    public function test_admin_can_filter_users_by_date_range(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $inRange = User::factory()->create([
            'first_name' => 'EnRango',
            'created_at' => '2024-05-10 12:00:00',
        ]);
        $inRange->assignRole(UserRoles::STUDENT);

        $outOfRange = User::factory()->create([
            'first_name' => 'FueraRango',
            'created_at' => '2024-06-01 12:00:00',
        ]);
        $outOfRange->assignRole(UserRoles::STUDENT);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'date_range' => ['2024-05-01', '2024-05-31'],
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.date_range', ['2024-05-01', '2024-05-31'])
                ->has('users.data', 1)
                ->where('users.data.0.first_name', 'EnRango'));
    }

    public function test_admin_can_filter_users_by_name_and_email(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $match = User::factory()->create([
            'first_name' => 'Carla',
            'last_name' => 'Ruiz',
            'email' => 'carla.ruiz@example.com',
        ]);
        $match->assignRole(UserRoles::STUDENT);

        $other = User::factory()->create([
            'first_name' => 'Pedro',
            'last_name' => 'Lopez',
            'email' => 'pedro.lopez@example.com',
        ]);
        $other->assignRole(UserRoles::STUDENT);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'name' => 'Carla',
                'email' => 'carla.ruiz',
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.name', 'Carla')
                ->where('filters.email', 'carla.ruiz')
                ->has('users.data', 1)
                ->where('users.data.0.email', 'carla.ruiz@example.com'));
    }

    public function test_admin_can_filter_users_by_multiple_roles(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $alumno = User::factory()->create(['first_name' => 'AlumnoFiltro']);
        $alumno->assignRole(UserRoles::STUDENT);

        $docente = User::factory()->create(['first_name' => 'DocenteFiltro']);
        $docente->assignRole(UserRoles::TEACHER);

        $director = User::factory()->create(['first_name' => 'DirectorFiltro']);
        $director->assignRole(UserRoles::DIRECTOR);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'role' => [UserRoles::STUDENT, UserRoles::TEACHER],
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.role', [UserRoles::STUDENT, UserRoles::TEACHER])
                ->has('users.data', 2)
                ->where('users.data.0.first_name', 'DocenteFiltro')
                ->where('users.data.1.first_name', 'AlumnoFiltro'));
    }

    public function test_admin_can_filter_users_by_status(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $pending = User::factory()->pendingActivation()->create([
            'first_name' => 'PendienteFiltro',
        ]);
        $pending->assignRole(UserRoles::STUDENT);

        $inactive = User::factory()->inactive()->create([
            'first_name' => 'InactivoFiltro',
        ]);
        $inactive->assignRole(UserRoles::STUDENT);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'status' => [UserAccountStatus::PendingActivation->value],
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.status', [UserAccountStatus::PendingActivation->value])
                ->has('users.data', 1)
                ->where('users.data.0.first_name', 'PendienteFiltro')
                ->where('users.data.0.status', UserAccountStatus::PendingActivation->value));
    }

    public function test_admin_can_filter_users_by_user_type(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $student = User::factory()->student()->create([
            'first_name' => 'AlumnoTipo',
        ]);
        $this->seedStudentCareer($student, 'TIC');
        $student->studentProfile?->forceFill([
            'generation' => '2025-1',
            'current_term' => 2,
            'academic_status' => AcademicStatus::TemporaryLeave,
        ])->save();
        $student->assignRole(UserRoles::STUDENT);

        $teacher = User::factory()->teacher()->create([
            'first_name' => 'DocenteTipo',
        ]);
        $this->seedTeacherCareer($teacher, 'TIC');
        $teacher->assignRole(UserRoles::TEACHER);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'user_type' => UserType::Academic->value,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.user_type', UserType::Academic->value)
                ->has('users.data', 1)
                ->where('users.data.0.first_name', 'AlumnoTipo')
                ->where('users.data.0.user_type', UserType::Academic->value)
                ->where('users.data.0.academic_status', AcademicStatus::TemporaryLeave->value)
                ->where('users.data.0.generation', '2025-1')
                ->where('users.data.0.current_term', 2));

        $this->actingAs($admin)
            ->get(route('users.index', [
                'user_type' => UserType::Workforce->value,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.user_type', UserType::Workforce->value)
                ->has('users.data', 1)
                ->where('users.data.0.first_name', 'DocenteTipo')
                ->where('users.data.0.can_be_advisor', true));
    }

    public function test_admin_can_filter_students_by_academic_status(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(UserRoles::ADMIN);

        $active = User::factory()->student()->create([
            'first_name' => 'AlumnoActivo',
        ]);
        $this->seedStudentCareer($active, 'TIC');
        $active->assignRole(UserRoles::STUDENT);

        $dropped = User::factory()->student()->create([
            'first_name' => 'AlumnoBaja',
        ]);
        $this->seedStudentCareer($dropped, 'TIC');
        $dropped->studentProfile?->forceFill([
            'academic_status' => AcademicStatus::Dropped,
        ])->save();
        $dropped->assignRole(UserRoles::STUDENT);

        $this->actingAs($admin)
            ->get(route('users.index', [
                'user_type' => UserType::Academic->value,
                'academic_status' => [AcademicStatus::Dropped->value],
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->where('filters.academic_status', [AcademicStatus::Dropped->value])
                ->has('users.data', 1)
                ->where('users.data.0.first_name', 'AlumnoBaja')
                ->where('users.data.0.academic_status', AcademicStatus::Dropped->value));
    }

    public function test_career_director_only_lists_users_from_same_career(): void
    {

        $director = User::factory()->teacher()->create();
        $this->seedCareerDirector($director, 'TIC');
        $director->assignRole(UserRoles::CAREER_DIRECTOR);

        $sameCareer = User::factory()->student()->create([
            'first_name' => 'Misma',
        ]);
        $this->seedStudentCareer($sameCareer, 'TIC');
        $sameCareer->assignRole(UserRoles::STUDENT);

        $otherCareer = User::factory()->student()->create([
            'first_name' => 'Otra',
        ]);
        $this->seedStudentCareer($otherCareer, 'ER');
        $otherCareer->assignRole(UserRoles::STUDENT);

        $this->actingAs($director)
            ->get(route('users.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('panel/users/index')
                ->has('users.data', 1)
                ->where('users.data.0.id', $sameCareer->id)
                ->where('users.data.0.career', 'TIC')
                ->where('careerPolicy.can_select_career', false)
                ->where('careerPolicy.locked_career', 'TIC'));
    }

    public function test_teacher_cannot_create_users(): void
    {
        $docente = User::factory()->create();
        $docente->assignRole(UserRoles::TEACHER);

        $this->actingAs($docente)
            ->post(route('users.store'), [
                'first_name' => 'Ana',
                'last_name' => 'Lopez',
                'email' => 'ana@example.com',
                'career' => 'TIC',
                'role' => UserRoles::STUDENT,
            ])
            ->assertForbidden();
    }

    public function test_director_seed_includes_granular_user_action_permissions(): void
    {
        $director = Role::findByName(UserRoles::DIRECTOR);
        $careerDirector = Role::findByName(UserRoles::CAREER_DIRECTOR);

        foreach (['users.toggle-active', 'users.update-role', 'users.password-link'] as $permission) {
            $this->assertTrue($director->hasPermissionTo($permission));
            $this->assertTrue($careerDirector->hasPermissionTo($permission));
        }
    }

    public function test_user_with_only_edit_cannot_use_split_user_actions(): void
    {
        $actor = User::factory()->create();
        $actor->givePermissionTo([
            'users.index',
            'users.edit',
            UserRoles::CAREER_ANY,
        ]);

        $target = User::factory()->create([
            'status' => UserAccountStatus::Active,
        ]);
        $this->seedStudentCareer($target, 'TIC');
        $target->assignRole(UserRoles::STUDENT);

        $this->actingAs($actor)
            ->put(route('users.update', $target), [
                'first_name' => 'Ana',
                'last_name' => 'Editada',
                'email' => $target->email,
                'career' => 'TIC',
            ])
            ->assertRedirect(route('users.index'));

        $this->actingAs($actor)
            ->patch(route('users.update-role', $target), [
                'role' => UserRoles::TEACHER,
            ])
            ->assertForbidden();

        $this->actingAs($actor)
            ->patch(route('users.toggle-active', $target))
            ->assertForbidden();

        $this->actingAs($actor)
            ->post(route('users.password-link', $target))
            ->assertForbidden();
    }

    public function test_user_with_dedicated_permissions_can_run_split_user_actions(): void
    {
        Notification::fake();

        $actor = User::factory()->create();
        $actor->givePermissionTo([
            'users.index',
            'users.update-role',
            'users.toggle-active',
            'users.password-link',
            UserRoles::CAREER_ANY,
            UserRoles::assignPermissionName(UserRoles::TEACHER),
        ]);

        $target = User::factory()->student()->create([
            'status' => UserAccountStatus::Active,
        ]);
        $this->seedStudentCareer($target, 'TIC');
        $target->assignRole(UserRoles::STUDENT);

        $this->actingAs($actor)
            ->patch(route('users.update-role', $target), [
                'role' => UserRoles::TEACHER,
            ])
            ->assertRedirect(route('users.index'));
        $this->assertTrue($target->fresh()?->hasRole(UserRoles::TEACHER));

        $this->actingAs($actor)
            ->patch(route('users.toggle-active', $target))
            ->assertRedirect(route('users.index'));
        $this->assertSame(UserAccountStatus::Inactive, $target->fresh()?->status);

        $this->actingAs($actor)
            ->post(route('users.password-link', $target))
            ->assertRedirect(route('users.index'));

        Notification::assertSentTo($target, SetPasswordNotification::class);
    }

    public function test_granular_permission_migration_backfills_from_users_edit(): void
    {
        $role = Role::query()->create([
            'name' => 'legacy_user_editor',
            'guard_name' => 'web',
        ]);
        $role->givePermissionTo('users.edit');

        foreach (['users.toggle-active', 'users.update-role', 'users.password-link'] as $permission) {
            $this->assertFalse($role->hasPermissionTo($permission));
        }

        $migration = require database_path('migrations/2026_11_15_220000_add_granular_action_permissions.php');
        $migration->up();

        $role->refresh();
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (['users.toggle-active', 'users.update-role', 'users.password-link'] as $permission) {
            $this->assertTrue($role->hasPermissionTo($permission));
        }
    }
}
