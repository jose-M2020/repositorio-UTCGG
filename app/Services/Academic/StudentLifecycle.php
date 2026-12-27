<?php

namespace App\Services\Academic;

use App\Enums\AcademicStatus;
use App\Enums\StudentStageStatus;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Models\Curriculum;
use App\Models\CurriculumStage;
use App\Models\StudentProfile;
use App\Models\StudentStageRecord;
use App\Models\StudentTermChange;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class StudentLifecycle
{
    /**
     * @param  array{
     *     curriculum_id?: int|null,
     *     entry_academic_period_id?: int|null,
     *     current_term?: int|null,
     *     education_level_id?: int|null,
     *     admission_date?: string|null,
     *     admission_year?: int|null,
     * }  $options
     */
    public function registerStudent(
        StudentProfile $profile,
        ?User $changedBy = null,
        array $options = [],
    ): StudentProfile {
        $entry = $this->resolveEntryPeriod($profile, $options);
        if ($entry === null) {
            throw ValidationException::withMessages([
                'entry_academic_period_id' => 'No se encontró un periodo escolar de ingreso válido.',
            ]);
        }

        $curriculum = $this->resolveCurriculum(
            $profile->career_id,
            $entry,
            isset($options['curriculum_id']) ? (int) $options['curriculum_id'] : null,
        );

        if ($curriculum === null) {
            throw ValidationException::withMessages([
                'career' => 'No se pudo asignar plan de estudios a este alumno. '
                    .'Verifica que la carrera tenga un plan activo cuya fecha “aplica desde” '
                    .'sea anterior o igual al inicio del periodo escolar de ingreso.',
            ]);
        }

        return DB::transaction(function () use ($profile, $curriculum, $entry, $options, $changedBy): StudentProfile {
            $curriculum->loadMissing('stages');

            $entryTerm = $this->resolveEntryTerm($curriculum, $options);
            $currentTerm = ! empty($options['current_term']) ? (int) $options['current_term'] : $entryTerm;
            $stage = $this->stageForTerm($curriculum, $currentTerm);

            if ($stage === null) {
                throw ValidationException::withMessages([
                    'current_term' => 'El cuatrimestre no pertenece al plan de estudios.',
                ]);
            }

            if ($currentTerm < $entryTerm) {
                throw ValidationException::withMessages([
                    'current_term' => 'El cuatrimestre actual no puede ser anterior al de ingreso.',
                ]);
            }

            $anchor = $this->resolveInitialAnchor($entry, $entryTerm, $currentTerm);
            $fromTerm = $profile->current_term;
            $fromCurriculumId = $profile->curriculum_id;

            $profile->fill([
                'curriculum_id' => $curriculum->id,
                'entry_academic_period_id' => $entry->id,
                'term_academic_period_id' => $anchor->id,
                'current_term' => $currentTerm,
                'education_level_id' => $stage->education_level_id,
                'admission_year' => (int) AcademicPeriod::parseCode($entry->code)[0],
                'generation' => $this->computeGeneration($entry, $entryTerm, $curriculum),
                'academic_status' => AcademicStatus::Active,
            ]);

            if ($profile->admission_date === null) {
                $profile->admission_date = $entry->starts_at;
            }

            $profile->save();

            $this->closeOtherInProgressStageRecords($profile, exceptStageId: null);

            StudentStageRecord::query()->updateOrCreate(
                [
                    'student_profile_id' => $profile->id,
                    'curriculum_stage_id' => $stage->id,
                ],
                [
                    'started_academic_period_id' => $entry->id,
                    'status' => StudentStageStatus::InProgress,
                    'graduated_academic_period_id' => null,
                    'graduated_at' => null,
                    'titled_at' => null,
                ],
            );

            if ($fromTerm !== $currentTerm || $fromCurriculumId !== $curriculum->id) {
                $this->recordTermChange(
                    $profile,
                    $fromTerm,
                    $currentTerm,
                    $anchor,
                    StudentTermChangeReason::Manual,
                    $fromCurriculumId,
                    $curriculum->id,
                    $changedBy,
                );
            }

            return $profile->fresh([
                'curriculum',
                'entryAcademicPeriod',
                'termAcademicPeriod',
                'stageRecords',
            ]);
        });
    }

    public function graduateStage(
        StudentProfile $profile,
        AcademicPeriod $period,
        ?User $changedBy = null,
    ): StudentProfile {
        return DB::transaction(function () use ($profile, $period, $changedBy): StudentProfile {
            $profile = StudentProfile::query()->whereKey($profile->id)->lockForUpdate()->firstOrFail();
            $curriculum = $this->requireCurriculum($profile);
            $stage = $this->stageForTerm($curriculum, (int) $profile->current_term);

            if ($stage === null) {
                throw ValidationException::withMessages([
                    'current_term' => 'No hay etapa vigente para el cuatrimestre actual.',
                ]);
            }

            $record = $this->inProgressStageRecord($profile, $stage);

            if ($record === null) {
                throw ValidationException::withMessages([
                    'stage' => 'No hay una etapa en curso para egresar.',
                ]);
            }

            $record->update([
                'status' => StudentStageStatus::Graduated,
                'graduated_academic_period_id' => $period->id,
                'graduated_at' => now(),
            ]);

            $nextStage = $curriculum->stages
                ->where('position', '>', $stage->position)
                ->sortBy('position')
                ->first();

            $profile->update([
                'academic_status' => AcademicStatus::Graduated,
                'status_since_academic_period_id' => $period->id,
                'graduation_date' => $nextStage === null ? now()->toDateString() : $profile->graduation_date,
            ]);

            return $profile->fresh();
        });
    }

    public function titleStage(
        StudentProfile $profile,
        AcademicPeriod $period,
        ?User $changedBy = null,
    ): StudentProfile {
        return DB::transaction(function () use ($profile, $period): StudentProfile {
            $profile = StudentProfile::query()->whereKey($profile->id)->lockForUpdate()->firstOrFail();
            $curriculum = $this->requireCurriculum($profile);
            $stage = $this->stageForTerm($curriculum, (int) $profile->current_term);

            if ($stage === null) {
                throw ValidationException::withMessages([
                    'current_term' => 'No hay etapa vigente para el cuatrimestre actual.',
                ]);
            }

            $record = StudentStageRecord::query()
                ->where('student_profile_id', $profile->id)
                ->where('curriculum_stage_id', $stage->id)
                ->whereIn('status', [StudentStageStatus::Graduated, StudentStageStatus::InProgress])
                ->first();

            if ($record === null) {
                throw ValidationException::withMessages([
                    'stage' => 'No hay registro de etapa para titular.',
                ]);
            }

            $record->update([
                'status' => StudentStageStatus::Titled,
                'titled_at' => now(),
            ]);

            $profile->update([
                'academic_status' => AcademicStatus::Titled,
                'status_since_academic_period_id' => $period->id,
            ]);

            return $profile->fresh();
        });
    }

    public function dropStudent(
        StudentProfile $profile,
        AcademicPeriod $period,
        ?User $changedBy = null,
        ?string $note = null,
    ): StudentProfile {
        return $this->setNonActiveStatus(
            $profile,
            AcademicStatus::Dropped,
            $period,
            $changedBy,
            $note,
        );
    }

    public function setTemporaryLeave(
        StudentProfile $profile,
        AcademicPeriod $period,
        ?User $changedBy = null,
        ?string $note = null,
    ): StudentProfile {
        return $this->setNonActiveStatus(
            $profile,
            AcademicStatus::TemporaryLeave,
            $period,
            $changedBy,
            $note,
        );
    }

    public function resumeStudent(
        StudentProfile $profile,
        AcademicPeriod $period,
        ?User $changedBy = null,
    ): StudentProfile {
        return DB::transaction(function () use ($profile, $period, $changedBy): StudentProfile {
            $profile = StudentProfile::query()->whereKey($profile->id)->lockForUpdate()->firstOrFail();
            $previousStatus = $profile->academic_status;

            if (! in_array($previousStatus, [AcademicStatus::TemporaryLeave, AcademicStatus::Graduated], true)) {
                throw ValidationException::withMessages([
                    'academic_status' => 'Solo se puede reanudar desde baja temporal o egreso de etapa.',
                ]);
            }

            $curriculum = $this->requireCurriculum($profile);
            $fromTerm = (int) $profile->current_term;

            if ($previousStatus === AcademicStatus::Graduated) {
                $currentStage = $this->stageForTerm($curriculum, $fromTerm);

                if ($currentStage === null) {
                    throw ValidationException::withMessages([
                        'current_term' => 'No hay etapa asociada al cuatrimestre actual.',
                    ]);
                }

                $nextStage = $curriculum->stages
                    ->where('position', '>', $currentStage->position)
                    ->sortBy('position')
                    ->first();

                if ($nextStage === null) {
                    throw ValidationException::withMessages([
                        'stage' => 'No hay una etapa siguiente para continuar.',
                    ]);
                }

                $toTerm = $nextStage->first_term_number;

                $profile->fill([
                    'current_term' => $toTerm,
                    'education_level_id' => $nextStage->education_level_id,
                    'academic_status' => AcademicStatus::Active,
                    'status_since_academic_period_id' => $period->id,
                    'term_academic_period_id' => $period->id,
                ]);
                $profile->save();

                $this->closeOtherInProgressStageRecords($profile, exceptStageId: $nextStage->id);

                StudentStageRecord::query()->updateOrCreate(
                    [
                        'student_profile_id' => $profile->id,
                        'curriculum_stage_id' => $nextStage->id,
                    ],
                    [
                        'started_academic_period_id' => $period->id,
                        'status' => StudentStageStatus::InProgress,
                        'graduated_academic_period_id' => null,
                        'graduated_at' => null,
                        'titled_at' => null,
                    ],
                );

                $this->recordTermChange(
                    $profile,
                    $fromTerm,
                    $toTerm,
                    $period,
                    StudentTermChangeReason::Resume,
                    $curriculum->id,
                    $curriculum->id,
                    $changedBy,
                );
            } else {
                $profile->update([
                    'academic_status' => AcademicStatus::Active,
                    'status_since_academic_period_id' => $period->id,
                    'term_academic_period_id' => $period->id,
                ]);
            }

            return $profile->fresh();
        });
    }

    /**
     * @param  array{career_id: int, curriculum_id?: int|null}  $data
     */
    public function changeStudentCareer(
        StudentProfile $profile,
        AcademicPeriod $period,
        array $data,
        ?User $changedBy = null,
    ): StudentProfile {
        $careerId = (int) $data['career_id'];
        $careerExists = Career::query()->whereKey($careerId)->where('is_active', true)->exists();

        if (! $careerExists) {
            throw ValidationException::withMessages([
                'career_id' => 'La carrera no es válida.',
            ]);
        }

        return DB::transaction(function () use ($profile, $period, $data, $careerId, $changedBy): StudentProfile {
            $profile = StudentProfile::query()->whereKey($profile->id)->lockForUpdate()->firstOrFail();
            $fromCurriculumId = $profile->curriculum_id;
            $fromTerm = $profile->current_term;

            $entry = $profile->entry_academic_period_id !== null
                ? AcademicPeriod::query()->find($profile->entry_academic_period_id)
                : $period;

            if ($entry === null) {
                throw ValidationException::withMessages([
                    'entry_academic_period_id' => 'No hay periodo de ingreso para resolver el nuevo plan.',
                ]);
            }

            $curriculum = $this->resolveCurriculum(
                $careerId,
                $entry,
                isset($data['curriculum_id']) ? (int) $data['curriculum_id'] : null,
            );

            if ($curriculum === null) {
                throw ValidationException::withMessages([
                    'curriculum_id' => 'No hay plan de estudios aplicable para la nueva carrera.',
                ]);
            }

            $curriculum->loadMissing('stages');
            $firstStage = $curriculum->stages->sortBy('position')->first();

            if ($firstStage === null) {
                throw ValidationException::withMessages([
                    'curriculum_id' => 'El plan de estudios no tiene etapas.',
                ]);
            }

            $toTerm = $firstStage->first_term_number;

            foreach ($profile->stageRecords()->inProgress()->get() as $open) {
                $open->update(['status' => StudentStageStatus::Interrupted]);
            }

            $profile->fill([
                'career_id' => $careerId,
                'curriculum_id' => $curriculum->id,
                'current_term' => $toTerm,
                'education_level_id' => $firstStage->education_level_id,
                'academic_status' => AcademicStatus::Active,
                'status_since_academic_period_id' => $period->id,
                'term_academic_period_id' => $period->id,
                'generation' => $this->computeGeneration($entry, $toTerm, $curriculum),
            ]);
            $profile->save();

            StudentStageRecord::query()->create([
                'student_profile_id' => $profile->id,
                'curriculum_stage_id' => $firstStage->id,
                'started_academic_period_id' => $period->id,
                'status' => StudentStageStatus::InProgress,
            ]);

            $this->recordTermChange(
                $profile,
                $fromTerm,
                $toTerm,
                $period,
                StudentTermChangeReason::CareerChange,
                $fromCurriculumId,
                $curriculum->id,
                $changedBy,
            );

            return $profile->fresh();
        });
    }

    /**
     * @param  array{
     *     curriculum_id?: int|null,
     *     entry_academic_period_id?: int|null,
     *     admission_date?: string|null,
     *     admission_year?: int|null,
     * }  $options
     */
    public function resolveEntryPeriod(StudentProfile $profile, array $options = []): ?AcademicPeriod
    {
        // Resolve entry period: explicit ID -> admission date/year -> profile/current period.
        if (! empty($options['entry_academic_period_id'])) {
            return AcademicPeriod::query()->find((int) $options['entry_academic_period_id']);
        }

        if (! empty($options['admission_date'])) {
            $date = (string) $options['admission_date'];

            return AcademicPeriod::query()
                ->whereDate('starts_at', '<=', $date)
                ->whereDate('ends_at', '>=', $date)
                ->orderBy('sequence')
                ->first();
        }

        $year = $options['admission_year'] ?? $profile->admission_year;
        if ($year !== null) {
            $n = (int) config('academic.default_entry_period_n', 3);
            $code = AcademicPeriod::makeCode((int) $year, $n);

            return AcademicPeriod::query()->where('code', $code)->first();
        }

        if ($profile->admission_date !== null) {
            $date = $profile->admission_date->toDateString();

            return AcademicPeriod::query()
                ->whereDate('starts_at', '<=', $date)
                ->whereDate('ends_at', '>=', $date)
                ->orderBy('sequence')
                ->first();
        }

        return AcademicPeriod::query()->current()->first()
            ?? AcademicPeriod::query()->orderByDesc('sequence')->first();
    }

    public function resolveCurriculum(int $careerId, AcademicPeriod $entry, ?int $overrideId = null): ?Curriculum
    {
        // Resolve curriculum: explicit override, else latest active plan valid for entry date.
        if ($overrideId !== null) {
            return Curriculum::query()
                ->whereKey($overrideId)
                ->where('career_id', $careerId)
                ->first();
        }

        return Curriculum::query()
            ->active()
            ->where('career_id', $careerId)
            ->where(function ($query) use ($entry): void {
                $query->whereNull('applies_from')
                    ->orWhereDate('applies_from', '<=', $entry->starts_at);
            })
            ->orderByRaw('applies_from IS NULL')
            ->orderByDesc('applies_from')
            ->first();
    }

    /**
     * "{entry year}-{year the plan ends}". $startTerm is the term the student
     * started on in $entry (1, or the first term of the stage they entered
     * directly), never the term they are on today.
     */
    public function computeGeneration(AcademicPeriod $entry, int $startTerm, Curriculum $curriculum): string
    {
        $parsed = AcademicPeriod::parseCode($entry->code);

        if ($parsed === null) {
            return '';
        }

        [$year, $n] = $parsed;
        $totalTerms = (int) $curriculum->loadMissing('stages')->stages->sum('total_terms');
        $span = intdiv(($n - 1) + ($totalTerms - $startTerm), 3);
        $yearEnd = $year + $span;

        return "{$year}-{$yearEnd}";
    }

    public function isTermFrozen(StudentProfile $profile): bool
    {
        return $profile->academic_status !== AcademicStatus::Active;
    }

    /**
     * @throws ValidationException
     */
    public function advanceTerm(
        StudentProfile $profile,
        int $toTerm,
        AcademicPeriod $period,
        StudentTermChangeReason $reason,
        ?User $changedBy = null,
    ): StudentProfile {
        if ($this->isTermFrozen($profile)) {
            throw ValidationException::withMessages([
                'academic_status' => 'El cuatrimestre está congelado mientras el estado académico no sea activo.',
            ]);
        }

        $curriculum = $this->requireCurriculum($profile);
        $stage = $this->stageForTerm($curriculum, $toTerm);

        if ($stage === null) {
            throw ValidationException::withMessages([
                'to_term' => 'El cuatrimestre destino no pertenece al plan.',
            ]);
        }

        return DB::transaction(function () use ($profile, $toTerm, $period, $reason, $changedBy, $stage): StudentProfile {
            $fromTerm = $profile->current_term;
            $fromPeriodId = $profile->term_academic_period_id;

            $profile->update([
                'current_term' => $toTerm,
                'education_level_id' => $stage->education_level_id,
                'term_academic_period_id' => $period->id,
            ]);

            $fromTermInt = $fromTerm !== null ? (int) $fromTerm : null;
            $anchorChanged = $fromPeriodId !== $period->id;

            if ($fromTermInt !== $toTerm || $anchorChanged) {
                $this->recordTermChange(
                    $profile,
                    $fromTermInt,
                    $toTerm,
                    $period,
                    $reason,
                    $profile->curriculum_id,
                    $profile->curriculum_id,
                    $changedBy,
                );
            }

            return $profile->fresh();
        });
    }

    private function setNonActiveStatus(
        StudentProfile $profile,
        AcademicStatus $status,
        AcademicPeriod $period,
        ?User $changedBy,
        ?string $note,
    ): StudentProfile {
        return DB::transaction(function () use ($profile, $status, $period): StudentProfile {
            $profile->update([
                'academic_status' => $status,
                'status_since_academic_period_id' => $period->id,
            ]);

            return $profile->fresh();
        });
    }

    private function requireCurriculum(StudentProfile $profile): Curriculum
    {
        $curriculum = $profile->curriculum()->with('stages')->first();

        if ($curriculum === null) {
            throw ValidationException::withMessages([
                'curriculum_id' => 'El alumno no tiene plan de estudios asignado.',
            ]);
        }

        return $curriculum;
    }

    private function stageForTerm(Curriculum $curriculum, int $termNumber): ?CurriculumStage
    {
        return $curriculum->stages->first(
            fn (CurriculumStage $stage): bool => $stage->containsTerm($termNumber),
        );
    }

    /**
     * Term the student started on in the entry period: the first term of the
     * stage they entered (education level), else the first term of the plan.
     *
     * @param  array{education_level_id?: int|null}  $options
     */
    private function resolveEntryTerm(Curriculum $curriculum, array $options): int
    {
        if (! empty($options['education_level_id'])) {
            $stage = $curriculum->stages
                ->firstWhere('education_level_id', (int) $options['education_level_id']);

            if ($stage !== null) {
                return $stage->first_term_number;
            }
        }

        return (int) ($curriculum->stages->min('first_term_number') ?? 1);
    }

    /**
     * Academic period the current term is confirmed for (USR-R18): the entry
     * period when the student is still on the term they entered on; otherwise
     * the current period, when it comes after the entry.
     */
    private function resolveInitialAnchor(AcademicPeriod $entry, int $entryTerm, int $currentTerm): AcademicPeriod
    {
        if ($currentTerm === $entryTerm) {
            return $entry;
        }

        $current = AcademicPeriod::query()->current()->first();

        return $current !== null && $current->sequence > $entry->sequence ? $current : $entry;
    }

    private function inProgressStageRecord(StudentProfile $profile, CurriculumStage $stage): ?StudentStageRecord
    {
        return StudentStageRecord::query()
            ->where('student_profile_id', $profile->id)
            ->where('curriculum_stage_id', $stage->id)
            ->where('status', StudentStageStatus::InProgress)
            ->first();
    }

    private function closeOtherInProgressStageRecords(StudentProfile $profile, ?int $exceptStageId): void
    {
        StudentStageRecord::query()
            ->where('student_profile_id', $profile->id)
            ->where('status', StudentStageStatus::InProgress)
            ->when($exceptStageId !== null, fn ($query) => $query->where('curriculum_stage_id', '!=', $exceptStageId))
            ->update(['status' => StudentStageStatus::Interrupted]);
    }

    private function recordTermChange(
        StudentProfile $profile,
        ?int $fromTerm,
        ?int $toTerm,
        AcademicPeriod $period,
        StudentTermChangeReason $reason,
        ?int $fromCurriculumId,
        ?int $toCurriculumId,
        ?User $changedBy,
    ): void {
        if ($fromTerm === $toTerm && $fromCurriculumId === $toCurriculumId && $reason !== StudentTermChangeReason::Confirm) {
            return;
        }

        StudentTermChange::query()->create([
            'student_profile_id' => $profile->id,
            'from_term' => $fromTerm,
            'to_term' => $toTerm,
            'academic_period_id' => $period->id,
            'reason' => $reason,
            'from_curriculum_id' => $fromCurriculumId,
            'to_curriculum_id' => $toCurriculumId,
            'changed_by' => $changedBy?->id,
        ]);
    }
}