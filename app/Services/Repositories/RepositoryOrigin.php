<?php

namespace App\Services\Repositories;

use App\Models\User;

/** Academic data a repository copies once, when it is created (REP-R23). */
final readonly class RepositoryOrigin
{
    public function __construct(
        public int $projectTypeId,
        public int $careerId,
        public ?int $educationLevelId,
        public ?string $generation,
        public ?int $projectPeriodId = null,
        public ?int $curriculumRequirementId = null,
        public ?int $termNumber = null,
        public ?User $lead = null,
    ) {}

    /**
     * @return array<string, int|string|null>
     */
    public function attributes(): array
    {
        return [
            'project_type_id' => $this->projectTypeId,
            'career_id' => $this->careerId,
            'education_level_id' => $this->educationLevelId,
            'generation' => $this->generation,
            'project_period_id' => $this->projectPeriodId,
            'lead_user_id' => $this->lead?->id,
            'curriculum_requirement_id' => $this->curriculumRequirementId,
            'term_number' => $this->termNumber,
        ];
    }
}
