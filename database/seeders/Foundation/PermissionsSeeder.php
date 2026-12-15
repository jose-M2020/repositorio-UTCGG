<?php

namespace Database\Seeders\Foundation;

use App\Enums\UserType;
use App\Models\Role;
use App\Support\Permissions;
use App\Support\RoleAssignPermissionSync;
use App\Support\UserRoles;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

/**
 * Bootstrap roles and permissions. Safe for production / empty environments.
 */
class PermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (Permissions::catalog() as $permission) {
            Permission::query()->updateOrCreate(
                ['name' => $permission['name'], 'guard_name' => 'web'],
                ['description' => $permission['description']],
            );
        }

        $systemRoles = [
            UserRoles::ADMIN => ['user_type' => UserType::Staff, 'label' => 'Administrador'],
            UserRoles::DIRECTOR => ['user_type' => UserType::Staff, 'label' => 'Director'],
            UserRoles::CAREER_DIRECTOR => ['user_type' => UserType::Workforce, 'label' => 'Director de carrera'],
            UserRoles::TEACHER => ['user_type' => UserType::Workforce, 'label' => 'Docente'],
            UserRoles::STUDENT => ['user_type' => UserType::Academic, 'label' => 'Alumno'],
        ];

        foreach ($systemRoles as $roleName => $attributes) {
            Role::query()->updateOrCreate(
                ['name' => $roleName, 'guard_name' => 'web'],
                [
                    'user_type' => $attributes['user_type'],
                    'label' => $attributes['label'],
                ],
            );
        }

        RoleAssignPermissionSync::syncAllExistingRoles();

        Role::query()->where('name', UserRoles::DIRECTOR)->firstOrFail()
            ->syncPermissions(Permissions::defaultsForRole(UserRoles::DIRECTOR));

        Role::query()->where('name', UserRoles::CAREER_DIRECTOR)->firstOrFail()
            ->syncPermissions(Permissions::defaultsForRole(UserRoles::CAREER_DIRECTOR));

        Role::query()->where('name', UserRoles::TEACHER)->firstOrFail()
            ->syncPermissions(Permissions::defaultsForRole(UserRoles::TEACHER));

        Role::query()->where('name', UserRoles::STUDENT)->firstOrFail()
            ->syncPermissions(Permissions::defaultsForRole(UserRoles::STUDENT));

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
