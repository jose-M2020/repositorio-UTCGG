<?php

namespace App\Services\Academic;

use App\Enums\AcademicStatus;
use App\Enums\CohortAdvanceRowAction;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\CurriculumStage;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class AdvanceCohortTermService
{
    public const MODE_ADVANCE = 'advance';
    public const MODE_CONFIRM = 'confirm';
    public const BOUNDARY_CONTINUE = 'continue';
    public const BOUNDARY_GRADUATE_STAGE = 'graduate_stage';

    public function __construct(
        private readonly StudentLifecycle $lifecycle,
    ) {}

    /**
     * Distinct intake cohorts (entry academic periods) that exist on active students.
     *
     * @param  list<int>|null  $careerIds  null/empty = all careers
     * @return list<array{
     *     id: int,
     *     code: string,
     *     name: string,
     *     sequence: int,
     *     generation: string|null,
     *     career_ids: list<int>,
     *     min_anchor_sequence: int|null
     * }>
     */
    public function listEntryGenerationOptions(?array $careerIds = null): array
    {
        $base = StudentProfile::query()
            ->where('academic_status', AcademicStatus::Active)
            ->whereNotNull('entry_academic_period_id');

        if (is_array($careerIds) && $careerIds !== []) {
            $base->whereIn('career_id', $careerIds);
        }

        $labels = (clone $base)
            ->selectRaw('entry_academic_period_id, MAX(generation) as generation')
            ->groupBy('entry_academic_period_id')
            ->pluck('generation', 'entry_academic_period_id');

        if ($labels->isEmpty()) {
            return [];
        }

        $careerPairs = (clone $base)
            ->select('entry_academic_period_id', 'career_id')
            ->distinct()
            ->get();

        $careersByEntry = [];
        foreach ($careerPairs as $pair) {
            $entryId = (int) $pair->entry_academic_period_id;
            $careersByEntry[$entryId] ??= [];
            $careersByEntry[$entryId][] = (int) $pair->career_id;
        }

        $minAnchorByEntry = (clone $base)
            ->join('academic_periods', 'academic_periods.id', '=', 'student_profiles.term_academic_period_id')
            ->whereNotNull('student_profiles.current_term')
            ->selectRaw('student_profiles.entry_academic_period_id, MIN(academic_periods.sequence) as min_anchor_sequence')
            ->groupBy('student_profiles.entry_academic_period_id')
            ->pluck('min_anchor_sequence', 'entry_academic_period_id');

        $periods = AcademicPeriod::query()
            ->whereIn('id', $labels->keys()->all())
            ->ordered()
            ->get(['id', 'code', 'name', 'sequence']);

        return $periods
            ->map(function (AcademicPeriod $period) use ($labels, $careersByEntry, $minAnchorByEntry): array {
                $generation = $labels->get($period->id);
                $careerIdsForEntry = array_values(array_unique(
                    $careersByEntry[$period->id] ?? [],
                ));
                $minAnchor = $minAnchorByEntry->get($period->id);

                return [
                    'id' => $period->id,
                    'code' => $period->code,
                    'name' => $period->name,
                    'sequence' => $period->sequence,
                    'generation' => is_string($generation) && $generation !== ''
                        ? $generation
                        : null,
                    'career_ids' => $careerIdsForEntry,
                    'min_anchor_sequence' => $minAnchor !== null ? (int) $minAnchor : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Lowest anchor sequence among active anchored students in scope.
     *
     * @param  list<int>|null  $careerIds
     * @param  list<int>|null  $entryPeriodIds
     */
    public function resolveMinAnchorSequence(
        ?array $careerIds = null,
        ?array $entryPeriodIds = null,
    ): ?int {
        $query = StudentProfile::query()
            ->join('academic_periods', 'academic_periods.id', '=', 'student_profiles.term_academic_period_id')
            ->where('student_profiles.academic_status', AcademicStatus::Active)
            ->whereNotNull('student_profiles.current_term');

        if (is_array($careerIds) && $careerIds !== []) {
            $query->whereIn('student_profiles.career_id', $careerIds);
        }

        if (is_array($entryPeriodIds) && $entryPeriodIds !== []) {
            $query->whereIn('student_profiles.entry_academic_period_id', $entryPeriodIds);
        }

        $min = $query->min('academic_periods.sequence');

        return $min !== null ? (int) $min : null;
    }

    /**
     * @param  array{
     *     destination_academic_period_id: int,
     *     mode: string,
     *     career_ids?: list<int>|null,
     *     entry_academic_period_ids?: list<int>|null,
     *     stage_boundary_decisions?: array<int, string>,
     *     excluded_student_ids?: list<int>,
     * }  $input
     * @return array{
     *     preview: bool,
     *     processed: int,
     *     skipped: int,
     *     errors: list<array{student_profile_id: int, message: string}>,
     *     rows: list<array<string, mixed>>,
     *     without_anchor: int,
     * }
     */
    public function run(User $actor, array $input, bool $preview = true): array
    {
        $destination = AcademicPeriod::query()->findOrFail(
            (int) $input['destination_academic_period_id'],
        );

        $mode = $input['mode'];
        if (! in_array($mode, [self::MODE_ADVANCE, self::MODE_CONFIRM], true)) {
            throw ValidationException::withMessages([
                'mode' => 'El modo debe ser advance o confirm.',
            ]);
        }

        $careerIds = $input['career_ids'] ?? null;
        $entryPeriodIds = $input['entry_academic_period_ids'] ?? null;
        $decisions = $input['stage_boundary_decisions'] ?? [];
        $excludedIds = array_fill_keys(
            array_map('intval', $input['excluded_student_ids'] ?? []),
            true,
        );

        $baseQuery = StudentProfile::query()
            ->with([
                'user:id,first_name,last_name,second_last_name',
                'career:id,code,name',
                'curriculum.stages.educationLevel:id,code,name',
                'termAcademicPeriod:id,sequence,code',
            ])
            ->where('academic_status', AcademicStatus::Active)
            ->whereNotNull('curriculum_id');

        if (is_array($careerIds) && $careerIds !== []) {
            $baseQuery->whereIn('career_id', $careerIds);
        }

        if (is_array($entryPeriodIds) && $entryPeriodIds !== []) {
            $baseQuery->whereIn('entry_academic_period_id', $entryPeriodIds);
        }

        $withoutAnchor = (clone $baseQuery)->where(function ($query): void {
            $query->whereNull('term_academic_period_id')
                ->orWhereNull('current_term');
        })->count();

        $query = (clone $baseQuery)
            ->whereNotNull('term_academic_period_id')
            ->whereNotNull('current_term');

        $rows = [];
        $errors = [];
        $processed = 0;
        $skipped = 0;

        /** @var StudentProfile $profile */
        foreach ($query->cursor() as $profile) {
            $row = $this->buildPreviewRow($profile, $destination, $mode, $decisions);

            if (isset($excludedIds[$profile->id])) {
                $row['action'] = CohortAdvanceRowAction::SkipExcluded->value;
                $row['needs_decision'] = false;
                unset($row['stage_boundary_decision']);
                $skipped++;
                $rows[] = $row;

                continue;
            }

            $action = CohortAdvanceRowAction::from($row['action']);

            if ($action->isSkipped()) {
                $skipped++;
                $rows[] = $row;

                continue;
            }

            if ($preview) {
                $rows[] = $row;

                continue;
            }

            if ($action === CohortAdvanceRowAction::NeedsDecision) {
                $errors[] = [
                    'student_profile_id' => $profile->id,
                    'message' => 'Falta decisión al final de etapa.',
                ];
                $row['applied'] = false;
                $row['error'] = $errors[array_key_last($errors)]['message'];
                $rows[] = $row;

                continue;
            }

            try {
                DB::transaction(function () use (
                    $profile,
                    $destination,
                    $mode,
                    $decisions,
                    $actor,
                ): void {
                    $this->apply($profile, $destination, $mode, $decisions, $actor);
                });
                $processed++;
                $row['applied'] = true;
            } catch (\Throwable $exception) {
                $errors[] = [
                    'student_profile_id' => $profile->id,
                    'message' => $exception instanceof ValidationException
                        ? collect($exception->errors())->flatten()->first() ?? $exception->getMessage()
                        : $exception->getMessage(),
                ];
                $row['applied'] = false;
                $row['error'] = $errors[array_key_last($errors)]['message'];
            }

            $rows[] = $row;
        }

        // Return the full sorted list (no SQL LIMIT): row rank depends on PHP-computed
        // actions, and typical scopes stay small enough (~hundreds per run).
        return [
            'preview' => $preview,
            'processed' => $processed,
            'skipped' => $skipped,
            'errors' => $errors,
            'rows' => $this->sortPreviewRows($rows),
            'without_anchor' => $withoutAnchor,
        ];
    }

    /**
     * Order by status (needs_decision → will_update → skipped), then by name.
     *
     * @param  list<array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function sortPreviewRows(array $rows): array
    {
        usort($rows, function (array $left, array $right): int {
            $rankDelta = $this->previewRowSortRank($left) <=> $this->previewRowSortRank($right);
            if ($rankDelta !== 0) {
                return $rankDelta;
            }

            return strcasecmp((string) ($left['full_name'] ?? ''), (string) ($right['full_name'] ?? ''));
        });

        return array_values($rows);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function previewRowSortRank(array $row): int
    {
        $action = CohortAdvanceRowAction::tryFrom((string) ($row['action'] ?? ''));

        if (($row['needs_decision'] ?? false) === true || $action === CohortAdvanceRowAction::NeedsDecision) {
            return 0;
        }

        if ($action !== null && $action->isSkipped()) {
            return 2;
        }

        return 1;
    }

    /**
     * @param  array<int, string>  $decisions
     */
    private function apply(
        StudentProfile $profile,
        AcademicPeriod $destination,
        string $mode,
        array $decisions,
        User $actor,
    ): void {
        $profile = StudentProfile::query()
            ->with('termAcademicPeriod:id,sequence')
            ->whereKey($profile->id)
            ->lockForUpdate()
            ->firstOrFail();

        $anchorSequence = $profile->termAcademicPeriod?->sequence;
        if ($anchorSequence !== null && $destination->sequence <= (int) $anchorSequence) {
            throw ValidationException::withMessages([
                'destination_academic_period_id' => 'El periodo destino debe ser posterior al ancla actual del alumno.',
            ]);
        }

        if ($anchorSequence !== null && $destination->sequence > (int) $anchorSequence + 1) {
            throw ValidationException::withMessages([
                'destination_academic_period_id' => 'El avance por cohorte solo permite avanzar al periodo inmediato siguiente.',
            ]);
        }

        $curriculum = $profile->curriculum()->with('stages.educationLevel:id,code,name')->first();

        if ($curriculum === null) {
            throw ValidationException::withMessages([
                'curriculum_id' => 'El alumno no tiene plan de estudios asignado.',
            ]);
        }
        $currentTerm = (int) $profile->current_term;
        $stage = $this->stageForTerm($curriculum, $currentTerm);

        if ($mode === self::MODE_CONFIRM) {
            if ($profile->term_academic_period_id === $destination->id) {
                return;
            }

            $this->lifecycle->advanceTerm(
                $profile,
                $currentTerm,
                $destination,
                StudentTermChangeReason::Confirm,
                $actor,
            );

            return;
        }

        $atBoundary = $stage !== null && $currentTerm === $stage->last_term_number;

        if ($atBoundary) {
            $decision = $decisions[$profile->id] ?? null;

            if ($decision === null) {
                throw ValidationException::withMessages([
                    'stage_boundary_decisions' => 'Falta decisión al final de etapa.',
                ]);
            }

            if ($decision === self::BOUNDARY_GRADUATE_STAGE) {
                $this->lifecycle->graduateStage($profile, $destination, $actor);

                return;
            }
        }

        $nextTerm = $currentTerm + 1;
        $nextStage = $this->stageForTerm($curriculum, $nextTerm);

        if ($nextStage === null) {
            throw ValidationException::withMessages([
                'current_term' => 'No hay cuatrimestre siguiente en el plan.',
            ]);
        }

        $this->lifecycle->advanceTerm(
            $profile,
            $nextTerm,
            $destination,
            StudentTermChangeReason::CohortAdvance,
            $actor,
        );
    }

    /**
     * @param  array<int, string>  $decisions
     * @return array<string, mixed>
     */
    private function buildPreviewRow(
        StudentProfile $profile,
        AcademicPeriod $destination,
        string $mode,
        array $decisions,
    ): array {
        $currentTerm = (int) $profile->current_term;
        $curriculum = $profile->curriculum;
        $stage = $curriculum ? $this->stageForTerm($curriculum, $currentTerm) : null;
        $atBoundary = $stage !== null && $currentTerm === $stage->last_term_number
            && $mode === self::MODE_ADVANCE;

        $toTerm = $currentTerm;
        $action = CohortAdvanceRowAction::AdvanceTerm;
        $needsDecision = false;
        $stageBoundaryDecision = null;

        $anchorSequence = $profile->termAcademicPeriod?->sequence;
        if ($anchorSequence !== null && $destination->sequence <= (int) $anchorSequence) {
            $action = CohortAdvanceRowAction::SkipDestinationNotForward;
        } elseif ($anchorSequence !== null && $destination->sequence > (int) $anchorSequence + 1) {
            $action = CohortAdvanceRowAction::SkipDestinationGap;
        } elseif ($mode === self::MODE_CONFIRM) {
            $action = CohortAdvanceRowAction::AnchorOnly;
            if ($profile->term_academic_period_id === $destination->id) {
                $action = CohortAdvanceRowAction::SkipAlreadyAnchored;
            }
        } else {
            $toTerm = $currentTerm + 1;
            if ($stage === null || ($atBoundary === false && $this->stageForTerm($curriculum, $toTerm) === null)) {
                $action = CohortAdvanceRowAction::SkipNoNextTerm;
            } elseif ($atBoundary) {
                $decision = $decisions[$profile->id] ?? null;
                if ($decision === null) {
                    $action = CohortAdvanceRowAction::NeedsDecision;
                    $needsDecision = true;
                    $toTerm = $currentTerm;
                } elseif ($decision === self::BOUNDARY_GRADUATE_STAGE) {
                    $action = CohortAdvanceRowAction::GraduateStage;
                    $stageBoundaryDecision = $decision;
                    $toTerm = $currentTerm;
                } else {
                    $action = CohortAdvanceRowAction::AdvanceTerm;
                    $stageBoundaryDecision = $decision;
                }
            }
        }

        $stageName = $stage?->educationLevel?->name ?? $stage?->degree_title;

        $row = [
            'student_profile_id' => $profile->id,
            'user_id' => $profile->user_id,
            'student_number' => $profile->student_number,
            'full_name' => $profile->user?->fullName() ?? '',
            'generation' => $profile->generation,
            'career_id' => $profile->career_id,
            'career_code' => $profile->career?->code,
            'career_name' => $profile->career?->name,
            'current_term' => $currentTerm,
            'to_term' => $toTerm,
            'stage_name' => $stageName,
            'stage_code' => $stage?->educationLevel?->code,
            'anchor_period_id' => $profile->term_academic_period_id,
            'destination_period_id' => $destination->id,
            'destination_period_code' => $destination->code,
            'at_stage_boundary' => $atBoundary,
            'action' => $action->value,
            'mode' => $mode,
            'needs_decision' => $needsDecision,
        ];

        if ($stageBoundaryDecision !== null) {
            $row['stage_boundary_decision'] = $stageBoundaryDecision;
        }

        return $row;
    }

    private function stageForTerm($curriculum, int $termNumber): ?CurriculumStage
    {
        return $curriculum?->stages->first(
            fn (CurriculumStage $stage): bool => $stage->containsTerm($termNumber),
        );
    }
}
