<?php

namespace Database\Seeders\Demo\Projects;

use App\Enums\ProjectPeriodStatus;
use App\Models\AcademicPeriod;
use App\Models\ProjectPeriod;
use App\Models\User;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Illuminate\Database\Seeder;

/**
 * Dev-only project periods (Integradora and Estadía) for the current academic
 * period and the previous one. The previous ones start open so the demo can
 * enroll and create projects in them; RepositoriesDemoSeeder closes them at
 * the end, leaving a finished history.
 */
class ProjectPeriodDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public const PROJECT_TYPE_CODES = ['integrative', 'internship'];

    public function run(): void
    {
        $current = $this->currentOrLatestPeriod();
        $adminId = User::query()->where('email', 'admin@example.com')->value('id');

        if ($current === null) {
            $this->command?->warn('ProjectPeriodDemoSeeder skipped: missing academic period.');

            return;
        }

        foreach (array_filter([$current, self::previousOf($current)]) as $academic) {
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

    public static function previousOf(AcademicPeriod $current): ?AcademicPeriod
    {
        return AcademicPeriod::query()
            ->where('starts_at', '<', $current->starts_at)
            ->orderByDesc('starts_at')
            ->first();
    }
}
