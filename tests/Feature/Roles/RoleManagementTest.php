<?php

namespace Tests\Feature\Roles;

use App\Enums\UserType;
use App\Models\Role;
use App\Models\User;
use App\Support\RoleAssignPermissionSync;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class RoleManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PermissionsSeeder::class);
    }

    public function test_guest_is_redirected_from_roles_index(): void
    {
        $this->get(route('roles.index'))
            ->assertRedirect(route('login'));
    }

    public function test_user_without_permission_cannot_view_roles_index(): void
    {
        $user = User::factory()->create();
        $user->assignRole('student');

        $this->actingAs($user)
            ->get(route('roles.index'))
            ->assertForbidden();
    }

    public function test_admin_can_view_roles_index(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->get(route('roles.index'))
            ->assertOk();
    }

    public function test_admin_can_create_role_with_permissions(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)->post(route('roles.store'), [
            'label' => 'Alumno invitado',
            'name' => 'student_guest',
            'user_type' => UserType::Academic->value,
            'permissions' => ['users.index', 'roles.index'],
        ]);

        $response->assertRedirect(route('roles.index'));

        $role = Role::query()->where('name', 'student_guest')->first();
        $this->assertNotNull($role);
        $this->assertSame('Alumno invitado', $role->label);
        $this->assertSame(UserType::Academic, $role->user_type);
        $this->assertTrue($role->hasPermissionTo('users.index'));
        $this->assertTrue($role->hasPermissionTo('roles.index'));
        $this->assertDatabaseHas('permissions', [
            'name' => RoleAssignPermissionSync::permissionName('student_guest'),
            'guard_name' => 'web',
        ]);
    }

    public function test_admin_can_create_role_with_auto_slug_name(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)->post(route('roles.store'), [
            'label' => 'Coordinador académico',
            'user_type' => UserType::Staff->value,
            'permissions' => ['users.index'],
        ]);

        $response->assertRedirect(route('roles.index'));
        $this->assertDatabaseHas('roles', [
            'name' => 'coordinador_academico',
            'label' => 'Coordinador académico',
            'user_type' => UserType::Staff->value,
        ]);
    }

    public function test_admin_can_update_role_label_without_renaming(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->create([
            'name' => 'temporal',
            'label' => 'Temporal',
            'guard_name' => 'web',
            'user_type' => UserType::Staff,
        ]);
        RoleAssignPermissionSync::ensureFor('temporal');
        $role->syncPermissions(['users.index']);

        $response = $this->actingAs($admin)->put(route('roles.update', $role), [
            'label' => 'Temporal editado',
            'name' => 'temporal-editado',
            'user_type' => UserType::Workforce->value,
            'permissions' => ['roles.index'],
        ]);

        $response->assertRedirect(route('roles.index'));
        $this->assertDatabaseHas('roles', [
            'id' => $role->id,
            'name' => 'temporal',
            'label' => 'Temporal editado',
            'user_type' => UserType::Workforce->value,
        ]);
        $this->assertTrue($role->fresh()?->hasPermissionTo('roles.index'));
        $this->assertFalse($role->fresh()?->hasPermissionTo('users.index'));
        $this->assertDatabaseHas('permissions', [
            'name' => RoleAssignPermissionSync::permissionName('temporal'),
            'guard_name' => 'web',
        ]);
    }

    public function test_admin_can_update_system_role_label_and_permissions(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->where('name', 'student')->firstOrFail();

        $response = $this->actingAs($admin)->put(route('roles.update', $role), [
            'label' => 'Alumno regular',
            'name' => 'student',
            'user_type' => UserType::Academic->value,
            'permissions' => ['repositories.index', 'files.index'],
        ]);

        $response->assertRedirect(route('roles.index'));
        $this->assertDatabaseHas('roles', [
            'id' => $role->id,
            'name' => 'student',
            'label' => 'Alumno regular',
        ]);
        $this->assertTrue($role->fresh()?->hasPermissionTo('repositories.index'));
        $this->assertTrue($role->fresh()?->hasPermissionTo('files.index'));
    }

    public function test_admin_can_delete_unused_custom_role(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->create([
            'name' => 'borrar',
            'label' => 'Borrar',
            'guard_name' => 'web',
            'user_type' => UserType::Staff,
        ]);
        RoleAssignPermissionSync::ensureFor('borrar');

        $response = $this->actingAs($admin)->delete(route('roles.destroy', $role));

        $response->assertRedirect(route('roles.index'));
        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
        $this->assertDatabaseMissing('permissions', [
            'name' => RoleAssignPermissionSync::permissionName('borrar'),
        ]);
    }

    public function test_admin_cannot_delete_role_assigned_to_users(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->create([
            'name' => 'coordinador',
            'label' => 'Coordinador',
            'guard_name' => 'web',
            'user_type' => UserType::Staff,
        ]);
        RoleAssignPermissionSync::ensureFor('coordinador');

        $user = User::factory()->create();
        $user->assignRole('coordinador');

        $response = $this->actingAs($admin)->delete(route('roles.destroy', $role));

        $response->assertRedirect(route('roles.index'));
        $response->assertSessionHas('error');
        $this->assertDatabaseHas('roles', ['id' => $role->id]);
        $this->assertDatabaseHas('permissions', [
            'name' => RoleAssignPermissionSync::permissionName('coordinador'),
        ]);
    }

    public function test_admin_cannot_delete_system_role(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->where('name', 'student')->firstOrFail();

        $response = $this->actingAs($admin)->delete(route('roles.destroy', $role));

        $response->assertRedirect(route('roles.index'));
        $response->assertSessionHas('error');
        $this->assertDatabaseHas('roles', ['id' => $role->id, 'name' => 'student']);
    }

    public function test_assign_permission_is_seeded_for_existing_roles(): void
    {
        foreach (['admin', 'director', 'career_director', 'teacher', 'student'] as $role) {
            $this->assertTrue(
                Permission::query()
                    ->where('name', RoleAssignPermissionSync::permissionName($role))
                    ->exists(),
            );
        }

        $director = Role::query()->where('name', 'director')->firstOrFail();
        $this->assertTrue($director->hasPermissionTo('users.career.any'));
        $this->assertTrue($director->hasPermissionTo(RoleAssignPermissionSync::permissionName('student')));

        $directorCarrera = Role::query()->where('name', 'career_director')->firstOrFail();
        $this->assertFalse($directorCarrera->hasPermissionTo('users.career.any'));
        $this->assertTrue($directorCarrera->hasPermissionTo(RoleAssignPermissionSync::permissionName('student')));
        $this->assertFalse($directorCarrera->hasPermissionTo(RoleAssignPermissionSync::permissionName('admin')));
    }

    public function test_create_role_validation_errors(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->from(route('roles.index'))
            ->post(route('roles.store'), []);

        $response->assertRedirect(route('roles.index'));
        $response->assertSessionHasErrors(['label', 'user_type']);
    }

    public function test_admin_cannot_change_system_role_user_type(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $role = Role::query()->where('name', 'student')->firstOrFail();

        $response = $this->actingAs($admin)
            ->from(route('roles.index'))
            ->put(route('roles.update', $role), [
                'label' => 'Alumno',
                'name' => 'student',
                'user_type' => UserType::Staff->value,
                'permissions' => ['repositories.index'],
            ]);

        $response->assertRedirect(route('roles.index'));
        $response->assertSessionHasErrors(['user_type']);
        $this->assertSame(UserType::Academic, $role->fresh()?->user_type);
    }
}
