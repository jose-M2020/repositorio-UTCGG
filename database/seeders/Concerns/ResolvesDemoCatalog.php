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
        return $this->careerIdByCode('TIC');
    }

    protected function careerIdByCode(string $code): ?int
    {
        $id = Career::query()->where('code', $code)->value('id');

        return $id !== null ? (int) $id : null;
    }

    /**
     * @param  list<string>  $codes
     * @return array<string, int> Map of career code => career id
     */
    protected function careerIdsByCodes(array $codes): array
    {
        if ($codes === []) {
            return [];
        }

        return Career::query()
            ->whereIn('code', $codes)
            ->pluck('id', 'code')
            ->map(fn ($id): int => (int) $id)
            ->all();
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
            $factory = User::factory();

            if ($role === UserRoles::STUDENT) {
                $factory = $factory->student();
            }

            $user = $factory->create(array_merge([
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
