<?php

namespace Database\Seeders\Demo\Support;

/**
 * The only project type / level / term combinations the demo uses.
 * Curriculum requirements, period enrollments and demo repositories are
 * all built from this list, so an impossible combination can't be defined.
 */
enum DemoProjectSlot: string
{
    case IntegrativeTsu = 'integrative_tsu';
    case InternshipTsu = 'internship_tsu';
    case IntegrativeEngineering = 'integrative_engineering';
    case InternshipEngineering = 'internship_engineering';
    case Special = 'special';

    public function projectTypeCode(): string
    {
        return match ($this) {
            self::IntegrativeTsu, self::IntegrativeEngineering => 'integrative',
            self::InternshipTsu, self::InternshipEngineering => 'internship',
            self::Special => 'special_project',
        };
    }

    /** Null: Proyecto Especial takes the level from the lead's profile (or none). */
    public function educationLevelCode(): ?string
    {
        return match ($this) {
            self::IntegrativeTsu, self::InternshipTsu => 'TSU',
            self::IntegrativeEngineering, self::InternshipEngineering => 'engineering',
            self::Special => null,
        };
    }

    /** Curriculum term of the requirement; null means no term and no project period. */
    public function term(): ?int
    {
        return match ($this) {
            self::IntegrativeTsu => 3,
            self::InternshipTsu => 6,
            self::IntegrativeEngineering => 9,
            self::InternshipEngineering => 12,
            self::Special => null,
        };
    }

    public function hasPeriod(): bool
    {
        return $this->term() !== null;
    }

    /** Matches `is_team_project` in ProjectTypeSeeder. */
    public function isTeamProject(): bool
    {
        return $this->projectTypeCode() === 'integrative';
    }

    /**
     * @return list<self>
     */
    public static function withPeriod(): array
    {
        return array_values(array_filter(self::cases(), fn (self $slot): bool => $slot->hasPeriod()));
    }
}
