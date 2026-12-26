<?php

namespace Database\Seeders\Demo\Support;

use Database\Seeders\Demo\Users\Students\DroppedSeeder;
use Database\Seeders\Demo\Users\Students\EngineeringSeeder;
use Database\Seeders\Demo\Users\Students\FreshCohortSeeder;
use Database\Seeders\Demo\Users\Students\GraduatedStageSeeder;
use Database\Seeders\Demo\Users\Students\MidProgressSeeder;
use Database\Seeders\Demo\Users\Students\NearGraduationSeeder;
use Database\Seeders\Demo\Users\Students\TemporaryLeaveSeeder;
use Database\Seeders\Demo\Users\Students\TitledSeeder;
use Database\Seeders\Demo\Users\Students\WithoutAnchorSeeder;
use Illuminate\Database\Seeder;

/**
 * Allowed student lifecycle scenario keys for declarative demo profiles.
 */
enum DemoScenarioType: string
{
    case FreshCohort = 'fresh_cohort';
    case MidProgress = 'mid_progress';
    case Engineering = 'engineering';
    case NearGraduation = 'near_graduation';
    case TemporaryLeave = 'temporary_leave';
    case Dropped = 'dropped';
    case GraduatedStage = 'graduated_stage';
    case Titled = 'titled';
    case WithoutAnchor = 'without_anchor';

    /**
     * @return class-string<Seeder>
     */
    public function seederClass(): string
    {
        return match ($this) {
            self::FreshCohort => FreshCohortSeeder::class,
            self::MidProgress => MidProgressSeeder::class,
            self::Engineering => EngineeringSeeder::class,
            self::NearGraduation => NearGraduationSeeder::class,
            self::TemporaryLeave => TemporaryLeaveSeeder::class,
            self::Dropped => DroppedSeeder::class,
            self::GraduatedStage => GraduatedStageSeeder::class,
            self::Titled => TitledSeeder::class,
            self::WithoutAnchor => WithoutAnchorSeeder::class,
        };
    }
}
