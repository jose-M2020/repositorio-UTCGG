<?php

namespace Database\Seeders\Demo\Support;

/**
 * Typed scenario row for declarative demo student seeding.
 *
 * `term` / `terms` is where the generation stands in the reference period when
 * nobody falls behind; the generation (September entry) comes from it, see
 * DemoCalendar::entryFor(). Scenarios with a status (leave, dropped, graduated,
 * titled) apply it when the student reaches `statusTerm`, which must fall on or
 * before the historic period. `delayed` adds that many students of the same
 * generation who repeated a term: same generation, one term behind.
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
        public ?int $term = null,
        public ?array $terms = null,
        public ?int $statusTerm = null,
        public int $delayed = 0,
        public ?array $careers = null,
        public bool $includeDefaultAccount = false,
    ) {}

    /**
     * Payload shape expected by individual scenario seeders.
     *
     * @return array{
     *     type: string,
     *     student_count: int,
     *     term?: int,
     *     terms?: list<int>,
     *     status_term?: int,
     *     delayed?: int,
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

        if ($this->term !== null) {
            $payload['term'] = $this->term;
        }

        if ($this->terms !== null) {
            $payload['terms'] = $this->terms;
        }

        if ($this->statusTerm !== null) {
            $payload['status_term'] = $this->statusTerm;
        }

        if ($this->delayed > 0) {
            $payload['delayed'] = $this->delayed;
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
