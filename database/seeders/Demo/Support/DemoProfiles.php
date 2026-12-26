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
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 11,
                    entryPeriod: '2025-1',
                    terms: [3, 3, 4],
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 4,
                    entryPeriod: '2024-3',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Engineering,
                    studentCount: 5,
                    entryPeriod: '2022-3',
                    terms: [9, 12],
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
            repositories: self::repositories(1),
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
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 13,
                    entryPeriod: '2025-1',
                    terms: [3, 3, 4],
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 4,
                    entryPeriod: '2024-3',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Engineering,
                    studentCount: 6,
                    entryPeriod: '2022-3',
                    terms: [9, 12],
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
            repositories: self::repositories(1),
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
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::MidProgress,
                    studentCount: 80,
                    entryPeriod: '2025-1',
                    terms: [2, 3, 4, 5],
                    includeDefaultAccount: true,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::NearGraduation,
                    studentCount: 50,
                    entryPeriod: '2024-3',
                    term: 6,
                ),
                new DemoScenarioDefinition(
                    type: DemoScenarioType::Engineering,
                    studentCount: 30,
                    entryPeriod: '2022-3',
                    terms: [9, 12],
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
            repositories: [
                ...self::repositories(3),
                new DemoRepositoryDefinition(
                    slot: DemoProjectSlot::IntegrativeTsu,
                    careers: [DemoCareerCode::Tic],
                    teamSize: 3,
                    additionalCareer: DemoCareerCode::RenewableEnergy,
                    academicAdvisor: true,
                ),
                // Proyecto Especial with a member of another career and generation (REP-R31).
                new DemoRepositoryDefinition(
                    slot: DemoProjectSlot::Special,
                    careers: [DemoCareerCode::Tic],
                    additionalCareer: DemoCareerCode::RenewableEnergy,
                    author: DemoRepositoryAuthor::Teacher,
                    cover: true,
                    publicFiles: 1,
                    public: true,
                ),
            ],
        );
    }

    /**
     * Repository cases shared by every profile; $scale multiplies the main ones.
     * Needs, per career: term 3 = 5 × scale + 3 (closed period), term 6 = 2 × scale + 2,
     * term 9 = 3 × scale, term 12 = scale + 1, plus 1 free user for Proyecto Especial.
     *
     * @return list<DemoRepositoryDefinition>
     */
    private static function repositories(int $scale): array
    {
        return [
            DemoRepositoryDefinition::complete(DemoProjectSlot::IntegrativeTsu, $scale),
            new DemoRepositoryDefinition(
                slot: DemoProjectSlot::IntegrativeTsu,
                count: $scale,
                teamSize: 2,
                author: DemoRepositoryAuthor::Teacher,
            ),
            DemoRepositoryDefinition::complete(DemoProjectSlot::InternshipTsu, $scale),
            new DemoRepositoryDefinition(
                slot: DemoProjectSlot::InternshipTsu,
                count: $scale,
                academicAdvisor: true,
                businessAdvisor: DemoBusinessAdvisorState::Pending,
                cover: true,
                privateFiles: 1,
            ),
            new DemoRepositoryDefinition(
                slot: DemoProjectSlot::InternshipTsu,
                academicAdvisor: true,
                businessAdvisor: DemoBusinessAdvisorState::Expired,
            ),
            new DemoRepositoryDefinition(slot: DemoProjectSlot::InternshipTsu),
            DemoRepositoryDefinition::complete(DemoProjectSlot::IntegrativeEngineering, $scale),
            DemoRepositoryDefinition::complete(DemoProjectSlot::InternshipEngineering, $scale),
            new DemoRepositoryDefinition(
                slot: DemoProjectSlot::InternshipEngineering,
                academicAdvisor: true,
                cover: true,
            ),
            DemoRepositoryDefinition::complete(DemoProjectSlot::Special),
            new DemoRepositoryDefinition(
                slot: DemoProjectSlot::Special,
                author: DemoRepositoryAuthor::Teacher,
                withLead: false,
                privateFiles: 1,
            ),
            DemoRepositoryDefinition::complete(DemoProjectSlot::IntegrativeTsu, closedPeriod: true),
        ];
    }
}
