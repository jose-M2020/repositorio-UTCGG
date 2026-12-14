<?php

namespace Database\Seeders\Demo\Support;

/**
 * Typed scenario row for declarative demo student seeding.
 */
final readonly class DemoScenarioDefinition
{
    /**
     * @param  list<DemoCareerCode>|null  $careers  Null = inherit profile careers
     * @param  list<int>|null  $terms
     */
    public function __construct(
        public DemoScenarioType $type,
        public int $studentCount,
        public ?string $entryPeriod = null,
        public ?string $statusPeriod = null,
        public ?int $term = null,
        public ?array $terms = null,
        public ?array $careers = null,
        public bool $includeDefaultAccount = false,
    ) {}

    /**
     * Payload shape expected by individual scenario seeders.
     *
     * @return array{
     *     type: string,
     *     student_count: int,
     *     entry_period?: string,
     *     status_period?: string,
     *     term?: int,
     *     terms?: list<int>,
     *     careers?: list<string>,
     *     include_default_account?: bool
     * }
     */
    public function toSeederPayload(?array $defaultCareers = null): array
    {
        $payload = [
            'type' => $this->type->value,
            'student_count' => $this->studentCount,
        ];

        if ($this->entryPeriod !== null) {
            $payload['entry_period'] = $this->entryPeriod;
        }

        if ($this->statusPeriod !== null) {
            $payload['status_period'] = $this->statusPeriod;
        }

        if ($this->term !== null) {
            $payload['term'] = $this->term;
        }

        if ($this->terms !== null) {
            $payload['terms'] = $this->terms;
        }

        if ($this->careers !== null && $this->careers !== []) {
            $payload['careers'] = array_map(
                static fn (DemoCareerCode $code): string => $code->value,
                $this->careers,
            );
        } elseif ($defaultCareers !== null && $defaultCareers !== []) {
            $payload['careers'] = $defaultCareers;
        }

        if ($this->includeDefaultAccount) {
            $payload['include_default_account'] = true;
        }

        return $payload;
    }
}
