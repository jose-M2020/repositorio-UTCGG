<?php

namespace Database\Seeders\Demo\Support;

/**
 * Declarative demo profiles (typed). Deterministic — no prompts/flags.
 */
final class DemoProfiles
{
    public const DEFAULT = DemoSeedProfile::Large;

    public static function resolve(?string $name = null): DemoProfileDefinition
    {
        $selected = DemoSeedProfile::tryFrom((string) ($name ?? env('DEMO_SEED_PROFILE', self::DEFAULT->value)))
            ?? self::DEFAULT;

        return self::all()[$selected->value];
    }

    /**
     * @return array<string, DemoProfileDefinition>
     */
    public static function all(): array
    {
        return [
            DemoSeedProfile::Small->value => self::small(),
            DemoSeedProfile::Medium->value => self::medium(),
            DemoSeedProfile::Large->value => self::large(),
        ];
    }

    private static function small(): DemoProfileDefinition
    {
        return new DemoProfileDefinition(
            careers: [DemoCareerCode::Tic],
            scenarios: [
                new DemoScenarioDefinition(
                    type: DemoScenarioType::FreshCohort,
                    studentCount: 2,
                    entryPeriod: '2026-3',
                    term: 1,
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 1,
                    entryPeriod: '2025-1',
                    terms: [3],
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 1,
                    entryPeriod: '2024-3',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::TemporaryLeave,
                    studentCount: 1,
                    entryPeriod: '2025-2',
                    term: 3,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Dropped,
                    studentCount: 1,
                    entryPeriod: '2025-1',
                    term: 2,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::GraduatedStage,
                    studentCount: 1,
                    entryPeriod: '2024-3',
                    statusPeriod: '2026-2',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Titled,
                    studentCount: 1,
                    entryPeriod: '2024-1',
                    statusPeriod: '2026-1',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::WithoutAnchor,
                    studentCount: 1,
                ),
            ],
        );
    }

    private static function medium(): DemoProfileDefinition
    {
        return new DemoProfileDefinition(
            careers: [DemoCareerCode::Tic, DemoCareerCode::Gastronomy],
            scenarios: [
                new DemoScenarioDefinition(
                    type: DemoScenarioType::FreshCohort,
                    studentCount: 4,
                    entryPeriod: '2026-3',
                    term: 1,
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 3,
                    entryPeriod: '2025-1',
                    terms: [3, 4],
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 2,
                    entryPeriod: '2024-3',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::TemporaryLeave,
                    studentCount: 1,
                    entryPeriod: '2025-2',
                    term: 3,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Dropped,
                    studentCount: 1,
                    entryPeriod: '2025-1',
                    term: 2,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::GraduatedStage,
                    studentCount: 1,
                    entryPeriod: '2024-3',
                    statusPeriod: '2026-2',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Titled,
                    studentCount: 1,
                    entryPeriod: '2024-1',
                    statusPeriod: '2026-1',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::WithoutAnchor,
                    studentCount: 2,
                ),
            ],
        );
    }

    private static function large(): DemoProfileDefinition
    {
        return new DemoProfileDefinition(
            careers: [
                DemoCareerCode::Tic,
                DemoCareerCode::Gastronomy,
                DemoCareerCode::MetalMechanics,
                DemoCareerCode::RenewableEnergy,
            ],
            scenarios: [
                new DemoScenarioDefinition(
                    type: DemoScenarioType::FreshCohort,
                    studentCount: 90,
                    entryPeriod: '2026-3',
                    term: 1,
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 80,
                    entryPeriod: '2025-1',
                    terms: [2, 3, 4, 5],
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 50,
                    entryPeriod: '2024-3',
                    term: 11,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::TemporaryLeave,
                    studentCount: 2,
                    entryPeriod: '2025-2',
                    term: 3,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Dropped,
                    studentCount: 2,
                    entryPeriod: '2025-1',
                    term: 2,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::GraduatedStage,
                    studentCount: 50,
                    entryPeriod: '2024-3',
                    statusPeriod: '2026-2',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Titled,
                    studentCount: 50,
                    entryPeriod: '2024-1',
                    statusPeriod: '2026-1',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::WithoutAnchor,
                    studentCount: 3,
                ),
            ],
        );
    }
}
