<?php

namespace App\Http\Controllers;

use App\Enums\UserType;
use App\Http\Requests\StoreRoleRequest;
use App\Http\Requests\UpdateRoleRequest;
use App\Models\Role;
use App\Support\Permissions;
use App\Support\RoleAssignPermissionSync;
use App\Support\UserRoles;
use Illuminate\Http\RedirectResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::ROLES_INDEX), only: ['index']),
            new Middleware(Permissions::ability(Permissions::ROLES_CREATE), only: ['store']),
            new Middleware(Permissions::ability(Permissions::ROLES_EDIT), only: ['update']),
            new Middleware(Permissions::ability(Permissions::ROLES_DESTROY), only: ['destroy']),
        ];
    }

    public function index(): Response
    {
        $roles = Role::query()
            ->with('permissions:id,name,description')
            ->withCount(['permissions', 'users'])
            ->orderBy('label')
            ->orderBy('name')
            ->paginate(10)
            ->through(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'label' => $role->displayLabel(),
                'user_type' => $role->user_type?->value,
                'permissions_count' => $role->permissions_count,
                'users_count' => $role->users_count,
                'can_delete' => UserRoles::canDelete($role),
                'is_system' => UserRoles::isSystem($role->name),
                'permissions' => $role->permissions
                    ->map(fn (Permission $permission) => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'description' => $permission->description,
                        'section' => Permissions::sectionFor($permission->name),
                    ])
                    ->values()
                    ->all(),
            ]);

        return Inertia::render('panel/roles/index', [
            'roles' => $roles,
            'permissionGroups' => $this->permissionGroups(),
            'userTypes' => UserRoles::userTypeSelectOptions(),
        ]);
    }

    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $roleName = $request->string('name')->toString();
        $label = $request->string('label')->toString();
        $userType = UserType::from($request->string('user_type')->toString());

        $role = Role::query()->create([
            'name' => $roleName,
            'label' => $label,
            'guard_name' => 'web',
            'user_type' => $userType,
        ]);

        RoleAssignPermissionSync::ensureFor($roleName);
        $role->syncPermissions($request->input('permissions', []));

        return redirect()
            ->route('roles.index')
            ->with('status', 'Rol creado exitosamente.');
    }

    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    {
        $userType = UserType::from($request->string('user_type')->toString());

        $role->update([
            'label' => $request->string('label')->toString(),
            'user_type' => $userType,
        ]);

        $role->syncPermissions($request->input('permissions', []));

        return redirect()
            ->route('roles.index')
            ->with('status', 'Rol actualizado exitosamente.');
    }

    public function destroy(Role $role): RedirectResponse
    {
        if (UserRoles::isSystem($role->name)) {
            return redirect()
                ->route('roles.index')
                ->with('error', 'No se puede eliminar un rol del sistema.');
        }

        if ($role->users()->exists()) {
            return redirect()
                ->route('roles.index')
                ->with(
                    'error',
                    'No se puede eliminar el rol porque tiene usuarios asignados. Reasigna esos usuarios primero.',
                );
        }

        $roleName = $role->name;
        $role->delete();
        RoleAssignPermissionSync::deleteFor($roleName);

        return redirect()
            ->route('roles.index')
            ->with('status', 'Rol eliminado exitosamente.');
    }

    /**
     * @return array<string, list<array{id: int, name: string, description: string|null, section: string}>>
     */
    private function permissionGroups(): array
    {
        $groups = [];

        foreach (Permission::query()->orderBy('name')->get(['id', 'name', 'description']) as $permission) {
            $group = strstr($permission->name, '.', true) ?: $permission->name;

            $groups[$group][] = [
                'id' => $permission->id,
                'name' => $permission->name,
                'description' => $permission->description,
                'section' => Permissions::sectionFor($permission->name),
            ];
        }

        ksort($groups);

        return $groups;
    }
}
