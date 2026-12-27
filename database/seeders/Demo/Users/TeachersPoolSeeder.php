<?php

namespace Database\Seeders\Demo\Users;

use App\Enums\CareerPosition;
use App\Enums\UserType;
use App\Models\CareerAssignment;
use App\Models\TeacherProfile;
use App\Support\UserRoles;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Dev-only teachers: TIC eligibility variants, plus two teachers and one
 * career director for every other demo career so each has eligible advisors.
 */
class TeachersPoolSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    /**
     * @param  list<string>  $careerCodes
     */
    public function run(array $careerCodes = ['TIC']): void
    {
        $ticCareerId = $this->ticCareerId();

        if ($ticCareerId === null) {
            return;
        }

        // Assigned since the historic period, so they can advise its projects (DemoCalendar).
        $startsAt = DemoCalendar::historic()->starts_at->toDateString();

        foreach ($this->careerIdsByCodes($careerCodes) as $code => $careerId) {
            if ($code === 'TIC') {
                continue;
            }

            $slug = strtolower($code);
            $this->ensureCareerStaff("docente.{$slug}@example.com", UserRoles::TEACHER, CareerPosition::Teacher, 'Docente', $code, $careerId, $startsAt);
            $this->ensureCareerStaff("docente.{$slug}.2@example.com", UserRoles::TEACHER, CareerPosition::Teacher, 'Docente 2', $code, $careerId, $startsAt);
            $this->ensureCareerStaff("director.{$slug}@example.com", UserRoles::CAREER_DIRECTOR, CareerPosition::CareerDirector, 'Director', $code, $careerId, $startsAt);
        }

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

    private function ensureCareerStaff(
        string $email,
        string $role,
        CareerPosition $position,
        string $firstName,
        string $lastName,
        int $careerId,
        string $startsAt,
    ): void {
        $user = $this->ensureDemoUser($email, $role, [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'user_type' => UserType::Workforce,
        ]);

        TeacherProfile::query()->updateOrCreate(
            ['user_id' => $user->id],
            ['primary_career_id' => $careerId, 'can_be_advisor' => true],
        );

        CareerAssignment::query()->firstOrCreate(
            [
                'user_id' => $user->id,
                'career_id' => $careerId,
                'position' => $position,
                'ends_at' => null,
            ],
            ['starts_at' => $startsAt],
        );
    }
}
