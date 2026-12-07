<?php

namespace Database\Seeders\Demo\Users;

use App\Enums\CareerPosition;
use App\Enums\UserType;
use App\Models\CareerAssignment;
use App\Models\TeacherProfile;
use App\Support\UserRoles;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Illuminate\Database\Seeder;

/**
 * Dev-only teachers with advisor eligibility variants.
 */
class TeachersPoolSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public function run(): void
    {
        $ticCareerId = $this->ticCareerId();

        if ($ticCareerId === null) {
            return;
        }

        $startsAt = now()->startOfYear()->toDateString();

        $teachers = [
            ['teacher.available@example.com', 'Ana', 'Disponible', true],
            ['teacher.full@example.com', 'Bruno', 'Saturado', true],
            ['teacher.unavailable@example.com', 'Carla', 'NoDisponible', true],
            ['teacher.not-advisor@example.com', 'Diego', 'SinAsesoria', false],
            ['teacher.pool.01@example.com', 'Elena', 'Pool', true],
            ['teacher.pool.02@example.com', 'Fernando', 'Pool', true],
        ];

        foreach ($teachers as [$email, $firstName, $lastName, $canBeAdvisor]) {
            $user = $this->ensureDemoUser($email, UserRoles::TEACHER, [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'user_type' => UserType::Workforce,
            ]);

            TeacherProfile::query()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'primary_career_id' => $ticCareerId,
                    'can_be_advisor' => $canBeAdvisor,
                ],
            );

            CareerAssignment::query()->firstOrCreate(
                [
                    'user_id' => $user->id,
                    'career_id' => $ticCareerId,
                    'position' => CareerPosition::Teacher,
                    'ends_at' => null,
                ],
                ['starts_at' => $startsAt],
            );
        }
    }
}
