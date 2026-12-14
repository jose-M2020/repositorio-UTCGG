<?php

namespace Database\Seeders\Demo\Support;

/**
 * Typed demo profile: careers + ordered scenario definitions.
 */
final readonly class DemoProfileDefinition
{
    /**
     * @param  list<DemoCareerCode>  $careers
     * @param  list<DemoScenarioDefinition>  $scenarios
     */
    public function __construct(
        public array $careers,
        public array $scenarios,
    ) {}

    /**
     * @return list<string>
     */
    public function careerCodes(): array
    {
        return array_map(
            static fn (DemoCareerCode $code): string => $code->value,
            $this->careers,
        );
    }
}
