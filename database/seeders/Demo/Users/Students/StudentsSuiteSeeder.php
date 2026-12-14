<?php

namespace Database\Seeders\Demo\Users\Students;

use Illuminate\Database\Seeder;

/**
 * Runs student lifecycle demo scenarios (either from declarative config or standalone defaults).
 */
class StudentsSuiteSeeder extends Seeder
{
    /**
     * @var array<string, class-string<Seeder>>
     */
    private const SCENARIO_MAP = [
        'fresh_cohort' => FreshCohortSeeder::class,
        'mid_progress' => MidProgressSeeder::class,
        'near_graduation' => NearGraduationSeeder::class,
        'temporary_leave' => TemporaryLeaveSeeder::class,
        'dropped' => DroppedSeeder::class,
        'graduated_stage' => GraduatedStageSeeder::class,
        'titled' => TitledSeeder::class,
        'without_anchor' => WithoutAnchorSeeder::class,
    ];

    /**
     * @param  list<array<string, mixed>>  $scenarios
     * @param  list<string>  $defaultCareers
     */
    public function run(array $scenarios = [], array $defaultCareers = ['TIC']): void
    {
        if ($scenarios === []) {
            $this->call(array_values(self::SCENARIO_MAP));

            return;
        }

        foreach ($scenarios as $scenario) {
            $type = $scenario['type'] ?? null;

            if (! is_string($type) || ! isset(self::SCENARIO_MAP[$type])) {
                continue;
            }

            if (! isset($scenario['careers']) || ! is_array($scenario['careers']) || $scenario['careers'] === []) {
                $scenario['careers'] = $defaultCareers;
            }

            $this->callWith(self::SCENARIO_MAP[$type], ['scenario' => $scenario]);
        }
    }
}
