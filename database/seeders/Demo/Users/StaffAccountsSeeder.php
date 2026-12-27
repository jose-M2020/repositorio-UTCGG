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
 * Dev-only fixed staff accounts for local login (password: password).
 */
class StaffAccountsSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public function run(): void
    {
        $ticCareerId = $this->ticCareerId();
        // Assigned since the historic period, so they can advise its projects (DemoCalendar).
        $startsAt = DemoCalendar::historic()->starts_at->toDateString();

        $this->ensureDemoUser('admin@example.com', UserRoles::ADMIN, [
            'first_name' => 'Admin',
            'last_name' => 'Admin',
            'user_type' => UserType::Staff,
        ]);

        $this->ensureDemoUser('director@example.com', UserRoles::DIRECTOR, [
            'first_name' => 'Director',
            'last_name' => 'General',
            'user_type' => UserType::Staff,
        ]);

        if ($ticCareerId === null) {
            return;
        }

        $directorCarrera = $this->ensureDemoUser('director.tic@example.com', UserRoles::CAREER_DIRECTOR, [
            'first_name' => 'Director',
            'last_name' => 'TIC',
            'user_type' => UserType::Workforce,
        ]);

        TeacherProfile::query()->updateOrCreate(
            ['user_id' => $directorCarrera->id],
            [
                'primary_career_id' => $ticCareerId,
                'can_be_advisor' => true,
            ],
        );

        CareerAssignment::query()->firstOrCreate(
            [
                'user_id' => $directorCarrera->id,
                'career_id' => $ticCareerId,
                'position' => CareerPosition::CareerDirector,
                'ends_at' => null,
            ],
            ['starts_at' => $startsAt],
        );

        $docente = $this->ensureDemoUser('docente@example.com', UserRoles::TEACHER, [
            'first_name' => 'Docente',
            'last_name' => 'Docente',
            'user_type' => UserType::Workforce,
        ]);

        TeacherProfile::query()->updateOrCreate(
            ['user_id' => $docente->id],
            [
                'primary_career_id' => $ticCareerId,
                'can_be_advisor' => true,
            ],
        );

        CareerAssignment::query()->firstOrCreate(
            [
                'user_id' => $docente->id,
                'career_id' => $ticCareerId,
                'position' => CareerPosition::Teacher,
                'ends_at' => null,
            ],
            ['starts_at' => $startsAt],
        );
    }
}
