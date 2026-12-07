<?php

namespace Database\Seeders\Demo\Projects;

use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use App\Models\User;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Illuminate\Database\Seeder;

/**
 * Dev-only open project period for TIC integrative on the current academic period.
 */
class ProjectPeriodDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public function run(): void
    {
        $academic = $this->currentOrLatestPeriod();
        $integrativeId = $this->projectTypeId('integrative');
        $internshipId = $this->projectTypeId('internship');
        $adminId = User::query()->where('email', 'admin@example.com')->value('id');

        if ($academic === null || $integrativeId === null) {
            $this->command?->warn('ProjectPeriodDemoSeeder skipped: missing academic period or project type.');

            return;
        }

        foreach (array_filter([$integrativeId, $internshipId]) as $typeId) {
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
                ],
            );
        }
    }
}
