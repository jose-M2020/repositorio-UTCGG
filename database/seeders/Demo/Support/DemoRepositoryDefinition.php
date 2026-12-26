<?php

namespace Database\Seeders\Demo\Support;

use InvalidArgumentException;

/**
 * One kind of demo repository and how many to create per career.
 * Impossible combinations throw here, before anything touches the database.
 */
final readonly class DemoRepositoryDefinition
{
    /**
     * @param  list<DemoCareerCode>|null  $careers  Null = every career of the profile
     * @param  int  $teamSize  Academic users in the team, lead included
     */
    public function __construct(
        public DemoProjectSlot $slot,
        public int $count = 1,
        public ?array $careers = null,
        public int $teamSize = 1,
        public ?DemoCareerCode $additionalCareer = null,
        public DemoRepositoryAuthor $author = DemoRepositoryAuthor::Lead,
        public bool $withLead = true,
        public bool $academicAdvisor = false,
        public DemoBusinessAdvisorState $businessAdvisor = DemoBusinessAdvisorState::None,
        public bool $cover = false,
        public int $publicFiles = 0,
        public int $privateFiles = 0,
        public bool $public = false,
        public bool $closedPeriod = false,
    ) {
        $this->assertConsistent();
    }

    /**
     * Everything the manage page asks for is done, and it's public.
     *
     * @param  list<DemoCareerCode>|null  $careers
     */
    public static function complete(
        DemoProjectSlot $slot,
        int $count = 1,
        ?array $careers = null,
        bool $closedPeriod = false,
    ): self {
        return new self(
            slot: $slot,
            count: $count,
            careers: $careers,
            teamSize: $slot->isTeamProject() ? 3 : 1,
            author: $slot->hasPeriod() ? DemoRepositoryAuthor::Lead : DemoRepositoryAuthor::Teacher,
            academicAdvisor: $slot->hasPeriod(),
            businessAdvisor: $slot->projectTypeCode() === 'internship'
                ? DemoBusinessAdvisorState::Confirmed
                : DemoBusinessAdvisorState::None,
            cover: true,
            publicFiles: 2,
            privateFiles: 1,
            public: true,
            closedPeriod: $closedPeriod,
        );
    }

    /**
     * Team members other than the lead.
     */
    public function collaboratorCount(): int
    {
        return $this->withLead ? $this->teamSize - 1 : 0;
    }

    private function assertConsistent(): void
    {
        $rules = [
            'count must be at least 1' => $this->count < 1,
            'teamSize must be at least 1' => $this->teamSize < 1,
            'a public repository needs a cover image (FILE-R7)' => $this->public && ! $this->cover,
            'only team project types can have more than one member' => $this->teamSize > 1 && ! $this->slot->isTeamProject(),
            'an additional career needs a lead, and a team of 2 or more in projects with a period' => $this->additionalCareer !== null
                && (! $this->withLead || ($this->slot->hasPeriod() && ($this->teamSize < 2 || ! $this->slot->isTeamProject()))),
            'only a teacher creates a Proyecto Especial (REP-R24)' => ! $this->slot->hasPeriod() && $this->author !== DemoRepositoryAuthor::Teacher,
            'only Proyecto Especial can be created without a lead (REP-R25)' => ! $this->withLead && $this->slot !== DemoProjectSlot::Special,
            'without a lead there is no team' => ! $this->withLead && $this->teamSize > 1,
            'academic advisors need a project period' => $this->academicAdvisor && ! $this->slot->hasPeriod(),
            'a closed period needs a slot with a period' => $this->closedPeriod && ! $this->slot->hasPeriod(),
            'files cannot be negative' => $this->publicFiles < 0 || $this->privateFiles < 0,
        ];

        foreach ($rules as $message => $broken) {
            if ($broken) {
                throw new InvalidArgumentException("DemoRepositoryDefinition ({$this->slot->value}): {$message}.");
            }
        }
    }
}
