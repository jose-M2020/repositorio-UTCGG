<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Demo\Support\DemoScenarioDefinition;
use Database\Seeders\Demo\Support\DemoScenarioType;
use Illuminate\Database\Seeder;

/**
 * Runs student lifecycle demo scenarios (typed definitions or standalone defaults).
 */
class StudentsSuiteSeeder extends Seeder
{
    /**
     * @param  list<DemoScenarioDefinition>  $scenarios
     * @param  list<string>  $defaultCareers
     */
    public function run(array $scenarios = [], array $defaultCareers = ['TIC']): void
    {
        if ($scenarios === []) {
            $this->call(array_map(
                static fn (DemoScenarioType $type): string => $type->seederClass(),
                DemoScenarioType::cases(),
            ));

            return;
        }

        foreach ($scenarios as $scenario) {
            if (! $scenario instanceof DemoScenarioDefinition) {
                continue;
            }

            $this->callWith($scenario->type->seederClass(), [
                'scenario' => $scenario->toSeederPayload($defaultCareers),
            ]);
        }
    }
}
