<?php

namespace Database\Seeders\Demo\Projects;

use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use App\Models\User;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;

/**
 * Dev-only project periods (Integradora and Estadía) for the reference academic
 * period and the historic one, a year earlier (DemoCalendar). The historic ones
 * start open so the demo can enroll and create projects in them;
 * RepositoriesDemoSeeder closes them afterwards, leaving a finished history.
 */
class ProjectPeriodDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public const PROJECT_TYPE_CODES = ['integrative', 'internship'];

    public function run(): void
    {
        $adminId = User::query()->where('email', 'admin@example.com')->value('id');

        foreach ([DemoCalendar::reference(), DemoCalendar::historic()] as $academic) {
            foreach (self::PROJECT_TYPE_CODES as $typeCode) {
                $typeId = $this->projectTypeId($typeCode);

                if ($typeId === null) {
                    continue;
                }

                ProjectPeriod::query()->updateOrCreate(
                    [
                        'academic_period_id' => $academic->id,
                        'project_type_id' => $typeId,
                    ],
                    [
                        'status' => ProjectPeriodStatus::Open,
                        'advisor_default_capacity' => 5,
                        'created_by' => $adminId,
                        'starts_at' => $academic->starts_at,
                        'ends_at' => $academic->ends_at,
                        'enrollment_opens_at' => $academic->starts_at,
                        'enrollment_closes_at' => null,
                    ],
                );
            }
        }
    }
}
