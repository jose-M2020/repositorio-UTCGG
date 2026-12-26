<?php

namespace Database\Seeders\Demo\Advisors;

use App\Enums\ProjectPeriodStatus;
use App\Models\AdvisorPeriodCapacity;
use App\Models\ProjectPeriod;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Dev-only advisor capacity variants on every open project period.
 */
class AcademicAdvisorCapacitySeeder extends Seeder
{
    public function run(): void
    {
        $periods = ProjectPeriod::query()
            ->where('status', ProjectPeriodStatus::Open)
            ->get();

        if ($periods->isEmpty()) {
            $this->command?->warn('AcademicAdvisorCapacitySeeder skipped: no open project period.');

            return;
        }

        $scenarios = [
            ['teacher.available@example.com', 5, true, 'Cupo libre'],
            ['teacher.full@example.com', 1, true, 'Cupo mínimo (fácil de saturar)'],
            ['teacher.unavailable@example.com', 5, false, 'No disponible en el periodo'],
            ['docente@example.com', 5, true, 'Docente base'],
        ];

        foreach ($scenarios as [$email, $maxProjects, $isAvailable, $notes]) {
            $userId = User::query()->where('email', $email)->value('id');

            if ($userId === null) {
                continue;
            }

            foreach ($periods as $period) {
                AdvisorPeriodCapacity::query()->updateOrCreate(
                    [
                        'project_period_id' => $period->id,
                        'user_id' => $userId,
                    ],
                    [
                        'max_projects' => $maxProjects,
                        'is_available' => $isAvailable,
                        'notes' => $notes,
                    ],
                );
            }
        }
    }
}
