<?php

namespace App\Support;

use App\Enums\UserType;
use App\Models\Career;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Str;

final class UserRoles
{
    public const ADMIN = 'admin';
    public const DIRECTOR = 'director';
    public const CAREER_DIRECTOR = 'career_director';
    public const TEACHER = 'teacher';
    public const STUDENT = 'student';
    public const CAREER_ANY = 'users.career.any';

    /** Technical Spatie identifier slug derived from a display label. */
    public static function slugFromLabel(string $label): string
    {
        $slug = Str::of($label)->ascii()->lower()->slug('_')->toString();

        return $slug !== '' ? $slug : 'role';
    }

    public static function uniqueNameFromLabel(string $label, ?int $ignoreId = null): string
    {
        $base = self::slugFromLabel($label);
        $name = $base;
        $suffix = 2;

        while (
            Role::query()
                ->where('name', $name)
                ->when(
                    $ignoreId !== null,
                    fn ($query) => $query->whereKeyNot($ignoreId),
                )
                ->exists()
        ) {
            $name = "{$base}_{$suffix}";
            $suffix++;
        }

        return $name;
    }

    /**
     * System-seeded roles: cannot be deleted.
     *
     * @return list<string>
     */
    public static function systemRoles(): array
    {
        return [
            self::ADMIN,
            self::DIRECTOR,
            self::CAREER_DIRECTOR,
            self::TEACHER,
            self::STUDENT,
        ];
    }

    public static function isSystem(string $role): bool
    {
        return in_array($role, self::systemRoles(), true);
    }

    public static function canDelete(Role $role): bool
    {
        if (self::isSystem($role->name)) {
            return false;
        }

        if (array_key_exists('users_count', $role->getAttributes())) {
            return (int) $role->users_count === 0;
        }

        return ! $role->users()->exists();
    }

    public static function assignPermissionName(string $role): string
    {
        return RoleAssignPermissionSync::permissionName($role);
    }

    /**
     * Academic / workforce roles need a career; staff does not.
     */
    public static function requiresCareer(string $role): bool
    {
        $type = self::userTypeForRole($role);

        return $type === UserType::Academic || $type === UserType::Workforce;
    }

    /**
     * Roles stored with this user_type (system + custom). Source of truth: roles.user_type.
     *
     * @return list<string>
     */
    public static function rolesForType(UserType $type): array
    {
        return Role::query()
            ->where('user_type', $type->value)
            ->orderBy('name')
            ->pluck('name')
            ->map(fn ($name): string => (string) $name)
            ->values()
            ->all();
    }

    public static function userTypeForRole(string $role): UserType
    {
        $stored = Role::query()->where('name', $role)->value('user_type');

        if ($stored instanceof UserType) {
            return $stored;
        }

        if (is_string($stored) && $stored !== '') {
            return UserType::from($stored);
        }

        // Fallback for incomplete seed / mid-migration only.
        return match ($role) {
            self::STUDENT => UserType::Academic,
            self::TEACHER, self::CAREER_DIRECTOR => UserType::Workforce,
            default => UserType::Staff,
        };
    }

    public static function isCompatibleWithType(string $role, UserType $type): bool
    {
        return self::userTypeForRole($role) === $type;
    }

    /**
     * @return list<array{value: string, label: string, roles: list<array{value: string, label: string}>}>
     */
    public static function typeOptions(): array
    {
        return array_map(
            fn (UserType $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
                'roles' => Role::query()
                    ->where('user_type', $type->value)
                    ->orderBy('label')
                    ->orderBy('name')
                    ->get(['name', 'label'])
                    ->map(fn (Role $role): array => [
                        'value' => $role->name,
                        'label' => $role->displayLabel(),
                    ])
                    ->values()
                    ->all(),
            ],
            UserType::cases(),
        );
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function userTypeSelectOptions(): array
    {
        return array_map(
            fn (UserType $type): array => [
                'value' => $type->value,
                'label' => $type->label(),
            ],
            UserType::cases(),
        );
    }

    public static function canSelectCareer(?User $user): bool
    {
        return $user?->can(self::CAREER_ANY) ?? false;
    }

    public static function isCareerScoped(?User $user): bool
    {
        if (! $user || self::canSelectCareer($user)) {
            return false;
        }

        return $user->can(Permissions::USERS_INDEX)
            || $user->can(Permissions::USERS_CREATE)
            || $user->can(Permissions::USERS_EDIT)
            || $user->can(Permissions::USERS_DESTROY);
    }

    /**
     * Roles the authenticated user may assign when creating/editing users.
     *
     * @return list<string>
     */
    public static function assignableBy(?User $authUser): array
    {
        if (! $authUser) {
            return [];
        }

        return Role::query()
            ->orderBy('label')
            ->orderBy('name')
            ->pluck('name')
            ->map(fn ($name): string => (string) $name)
            ->filter(fn (string $role): bool => $authUser->can(self::assignPermissionName($role)))
            ->values()
            ->all();
    }

    /**
     * @return list<array{value: string, label: string, requires_career: bool}>
     */
    public static function assignableOptionsFor(?User $authUser): array
    {
        if (! $authUser) {
            return [];
        }

        return Role::query()
            ->orderBy('label')
            ->orderBy('name')
            ->get(['name', 'label', 'user_type'])
            ->filter(fn (Role $role): bool => $authUser->can(self::assignPermissionName($role->name)))
            ->map(fn (Role $role): array => [
                'value' => $role->name,
                'label' => $role->displayLabel(),
                'requires_career' => self::requiresCareer($role->name),
            ])
            ->values()
            ->all();
    }

    /**
     * Role filter options for the users table (same set the actor may assign).
     *
     * @return list<array{value: string, label: string}>
     */
    public static function filterOptionsFor(?User $authUser): array
    {
        return array_map(
            fn (array $role): array => [
                'value' => $role['value'],
                'label' => $role['label'],
            ],
            self::assignableOptionsFor($authUser),
        );
    }

    /**
     * @return array{
     *     can_select_career: bool,
     *     locked_career: string|null,
     *     locked_career_label: string|null
     * }
     */
    public static function careerFormPolicyFor(?User $authUser): array
    {
        if (self::canSelectCareer($authUser)) {
            return [
                'can_select_career' => true,
                'locked_career' => null,
                'locked_career_label' => null,
            ];
        }

        $managedId = $authUser?->managedCareerIds()->first();
        $career = $managedId !== null
            ? Career::query()->find($managedId, ['id', 'code', 'name'])
            : $authUser?->primaryCareer();

        $code = $career?->code;
        $label = $career?->name;

        return [
            'can_select_career' => false,
            'locked_career' => $code,
            'locked_career_label' => $code && $label ? "{$code} — {$label}" : $code,
        ];
    }
}
