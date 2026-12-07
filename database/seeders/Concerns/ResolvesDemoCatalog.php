<?php

namespace Database\Seeders\Concerns;

use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Models\ProjectType;
use App\Models\User;
use App\Services\Academic\StudentLifecycle;
use App\Support\UserRoles;
use Illuminate\Support\Facades\Hash;

trait ResolvesDemoCatalog
{
    protected function ticCareerId(): ?int
    {
        $id = Career::query()->where('code', 'TIC')->value('id');

        return $id !== null ? (int) $id : null;
    }

    protected function periodByCode(string $code): ?AcademicPeriod
    {
        return AcademicPeriod::query()->where('code', $code)->first();
    }

    protected function currentOrLatestPeriod(): ?AcademicPeriod
    {
        return AcademicPeriod::query()
            ->where('status', 'current')
            ->first()
            ?? AcademicPeriod::query()->orderByDesc('starts_at')->first();
    }

    protected function projectTypeId(string $code): ?int
    {
        $id = ProjectType::query()->where('code', $code)->value('id');

        return $id !== null ? (int) $id : null;
    }

    protected function lifecycle(): StudentLifecycle
    {
        return app(StudentLifecycle::class);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    protected function ensureDemoUser(
        string $email,
        string $role,
        array $attributes = [],
    ): User {
        $user = User::query()->where('email', $email)->first();

        if ($user === null) {
            $user = User::factory()->create(array_merge([
                'email' => $email,
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ], $attributes));
        } else {
            $user->fill($attributes)->save();
        }

        if (! $user->hasRole($role)) {
            $user->assignRole($role);
        }

        return $user->fresh();
    }

    protected function ensureStudentRole(User $user): void
    {
        if (! $user->hasRole(UserRoles::STUDENT)) {
            $user->assignRole(UserRoles::STUDENT);
        }
    }
}
