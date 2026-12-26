<?php

namespace Database\Seeders\Demo\Projects;

use App\Enums\AcademicStatus;
use App\Enums\ProjectPeriodStatus;
use App\Models\ProjectPeriod;
use App\Models\User;
use App\Services\Advisors\PeriodEnrollmentService;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Database\Seeders\Demo\Support\DemoProfileDefinition;
use Database\Seeders\Demo\Support\DemoProfiles;
use Database\Seeders\Demo\Support\DemoProjectSlot;
use Illuminate\Database\Seeder;

/**
 * Enrolls academic users in project periods through the real service,
 * always aligned to the plan (no override):
 * - previous period: for each closedPeriod definition, as many users on the
 *   slot term as its teams need. RepositoriesDemoSeeder later closes that
 *   period and advances them one term, like a cohort advance;
 * - current period: every other active user whose current term is a slot term.
 */
class PeriodEnrollmentsDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public function run(PeriodEnrollmentService $enrollments, ?DemoProfileDefinition $profile = null): void
    {
        $profile ??= DemoProfiles::resolve();
        $current = $this->currentOrLatestPeriod();

        if ($current === null) {
            $this->command?->warn('PeriodEnrollmentsDemoSeeder skipped: no academic period.');

            return;
        }

        $previous = ProjectPeriodDemoSeeder::previousOf($current);

        if ($previous !== null) {
            foreach ($profile->repositories as $definition) {
                if (! $definition->closedPeriod) {
                    continue;
                }

                $careerCodes = $definition->careers === null
                    ? $profile->careerCodes()
                    : array_map(fn ($code): string => $code->value, $definition->careers);

                foreach ($this->careerIdsByCodes($careerCodes) as $careerId) {
                    $this->enroll($enrollments, $definition->slot, $previous->id, $careerId, $definition->teamSize * $definition->count);
                }
            }
        }

        foreach (DemoProjectSlot::withPeriod() as $slot) {
            $this->enroll($enrollments, $slot, $current->id);
        }
    }

    /**
     * Active users on the slot term who aren't enrolled yet in an open period
     * of the same project type (PER-R7). Historic picks start from the newest
     * ids so alumno@example.com stays in the current period.
     */
    private function enroll(
        PeriodEnrollmentService $enrollments,
        DemoProjectSlot $slot,
        int $academicPeriodId,
        ?int $careerId = null,
        ?int $limit = null,
    ): void {
        $typeId = $this->projectTypeId($slot->projectTypeCode());
        $period = ProjectPeriod::query()
            ->where('academic_period_id', $academicPeriodId)
            ->where('project_type_id', $typeId)
            ->first();

        if ($period === null) {
            return;
        }

        $userIds = User::query()
            ->academicUsers()
            ->whereHas('studentProfile', fn ($query) => $query
                ->where('academic_status', AcademicStatus::Active->value)
                ->where('current_term', $slot->term())
                ->when($careerId !== null, fn ($profiles) => $profiles->where('career_id', $careerId)))
            ->whereDoesntHave('periodParticipations', fn ($participations) => $participations
                ->whereIn('project_period_id', ProjectPeriod::query()
                    ->where('project_type_id', $typeId)
                    ->where('status', ProjectPeriodStatus::Open->value)
                    ->select('id')))
            ->when($limit !== null, fn ($query) => $query
                ->where('email', '!=', 'alumno@example.com')
                ->orderByDesc('id')
                ->limit($limit))
            ->orderBy('id')
            ->pluck('id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        if ($userIds !== []) {
            $enrollments->enrollMany($period, $userIds);
        }
    }
}
