<?php

namespace App\Models;

use App\Enums\UserType;
use Spatie\Permission\Models\Role as SpatieRole;

/**
 * @property string $name
 * @property string|null $label
 * @property UserType|null $user_type
 */
class Role extends SpatieRole
{
    protected function casts(): array
    {
        return [
            ...parent::casts(),
            'user_type' => UserType::class,
        ];
    }

    public function displayLabel(): string
    {
        if (is_string($this->label) && $this->label !== '') {
            return $this->label;
        }

        return $this->name;
    }

    /** Resolve UI label when you only have the Spatie role name. */
    public static function labelFor(string $name): string
    {
        $role = static::findByName($name);

        return $role?->displayLabel() ?? $name;
    }
}
