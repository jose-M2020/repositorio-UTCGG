<?php

namespace App\Services\Academic;

use App\Enums\AcademicStatus;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\CurriculumStage;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ImportStudentTermsService
{
    public const MAX_ROWS = 5000;

    public function __construct(
        private readonly StudentLifecycle $lifecycle,
    ) {}

    /**
     * @param  list<array{line: int, student_number: string, current_term: int, academic_period_code: string, academic_status?: string|null}>  $rows
     * @return array{
     *     preview: bool,
     *     accepted: int,
     *     rejected: list<array{line: int, student_number: string, reason: string}>,
     * }
     */
    public function run(User $actor, array $rows, bool $preview = true): array
    {
        if (count($rows) > self::MAX_ROWS) {
            throw ValidationException::withMessages([
                'file' => sprintf('El archivo supera el máximo de %d filas.', self::MAX_ROWS),
            ]);
        }

        $rejected = [];
        $accepted = 0;

        foreach ($rows as $row) {
            $validation = $this->validateRow($row);

            if ($validation !== null) {
                $rejected[] = $validation;

                continue;
            }

            if ($preview) {
                $accepted++;

                continue;
            }

            try {
                DB::transaction(function () use ($row, $actor): void {
                    $this->applyRow($row, $actor);
                });
                $accepted++;
            } catch (\Throwable $exception) {
                $rejected[] = [
                    'line' => $row['line'],
                    'student_number' => $row['student_number'],
                    'reason' => $exception instanceof ValidationException
                        ? collect($exception->errors())->flatten()->first() ?? $exception->getMessage()
                        : $exception->getMessage(),
                ];
            }
        }

        return [
            'preview' => $preview,
            'accepted' => $accepted,
            'rejected' => $rejected,
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function validateRow(array $row): ?array
    {
        $line = (int) $row['line'];
        $studentNumber = trim((string) $row['student_number']);

        if ($studentNumber === '') {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'Número de estudiante vacío.',
            ];
        }

        $profile = StudentProfile::query()
            ->with(['curriculum.stages'])
            ->where('student_number', $studentNumber)
            ->first();

        if ($profile === null) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'Alumno no encontrado.',
            ];
        }

        if (in_array($profile->academic_status, [AcademicStatus::Graduated, AcademicStatus::Titled], true)) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'El alumno está egresado o titulado.',
            ];
        }

        $statusValue = isset($row['academic_status']) ? trim((string) $row['academic_status']) : null;
        if ($statusValue !== null && $statusValue !== '') {
            if (in_array($statusValue, [AcademicStatus::Graduated->value, AcademicStatus::Titled->value], true)) {
                return [
                    'line' => $line,
                    'student_number' => $studentNumber,
                    'reason' => 'Estado académico no permitido en importación.',
                ];
            }
        }

        $period = AcademicPeriod::query()->where('code', trim((string) $row['academic_period_code']))->first();
        if ($period === null) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'Periodo escolar no válido.',
            ];
        }

        $toTerm = (int) $row['current_term'];
        $curriculum = $profile->curriculum;

        if ($curriculum === null) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'El alumno no tiene plan de estudios.',
            ];
        }

        if ($this->stageForTerm($curriculum->stages, $toTerm) === null) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'Cuatrimestre fuera del plan.',
            ];
        }

        $fromTerm = $profile->current_term;
        if ($fromTerm !== null && ! $this->isValidTermTransition($curriculum->stages, (int) $fromTerm, $toTerm)) {
            return [
                'line' => $line,
                'student_number' => $studentNumber,
                'reason' => 'Salto de etapa no válido.',
            ];
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function applyRow(array $row, User $actor): void
    {
        $profile = StudentProfile::query()
            ->where('student_number', trim((string) $row['student_number']))
            ->lockForUpdate()
            ->firstOrFail();

        $period = AcademicPeriod::query()
            ->where('code', trim((string) $row['academic_period_code']))
            ->firstOrFail();

        $toTerm = (int) $row['current_term'];
        $fromTerm = $profile->current_term;

        if ($fromTerm !== $toTerm) {
            $this->lifecycle->advanceTerm(
                $profile,
                $toTerm,
                $period,
                StudentTermChangeReason::Import,
                $actor,
            );
        } else {
            $profile->update(['term_academic_period_id' => $period->id]);
        }

        $statusValue = isset($row['academic_status']) ? trim((string) $row['academic_status']) : null;
        if ($statusValue !== null && $statusValue !== '') {
            $status = AcademicStatus::tryFrom($statusValue);
            if ($status === null) {
                throw ValidationException::withMessages([
                    'academic_status' => 'Estado académico no válido.',
                ]);
            }

            if (! in_array($status, [
                AcademicStatus::Active,
                AcademicStatus::TemporaryLeave,
                AcademicStatus::Dropped,
            ], true)) {
                throw ValidationException::withMessages([
                    'academic_status' => 'Estado académico no permitido en importación.',
                ]);
            }

            $profile->update([
                'academic_status' => $status,
                'status_since_academic_period_id' => $period->id,
            ]);
        }

        $profile->refresh();
    }

    /**
     * @param  \Illuminate\Support\Collection<int, CurriculumStage>|\Illuminate\Database\Eloquent\Collection<int, CurriculumStage>  $stages
     */
    private function isValidTermTransition($stages, int $fromTerm, int $toTerm): bool
    {
        if ($fromTerm === $toTerm) {
            return true;
        }

        $fromStage = $this->stageForTerm($stages, $fromTerm);
        $toStage = $this->stageForTerm($stages, $toTerm);

        if ($fromStage === null || $toStage === null) {
            return false;
        }

        if ($fromStage->id === $toStage->id) {
            return true;
        }

        return $fromTerm === $fromStage->last_term_number
            && $toTerm === $toStage->first_term_number;
    }

    /**
     * @param  \Illuminate\Support\Collection<int, CurriculumStage>|\Illuminate\Database\Eloquent\Collection<int, CurriculumStage>  $stages
     */
    private function stageForTerm($stages, int $termNumber): ?CurriculumStage
    {
        return $stages->first(
            fn (CurriculumStage $stage): bool => $stage->containsTerm($termNumber),
        );
    }

    /**
     * @return list<array{line: int, student_number: string, current_term: int, academic_period_code: string, academic_status?: string|null}>
     */
    public function parseCsv(string $contents): array
    {
        $lines = preg_split('/\R/', $contents) ?: [];
        $rows = [];
        $lineNumber = 0;

        foreach ($lines as $line) {
            $lineNumber++;
            $line = trim($line);

            if ($line === '') {
                continue;
            }

            if ($lineNumber === 1 && str_contains(strtolower($line), 'student_number')) {
                continue;
            }

            $parts = str_getcsv($line);

            if (count($parts) < 3) {
                continue;
            }

            $rows[] = [
                'line' => $lineNumber,
                'student_number' => trim($parts[0]),
                'current_term' => (int) trim($parts[1]),
                'academic_period_code' => trim($parts[2]),
                'academic_status' => isset($parts[3]) ? trim($parts[3]) : null,
            ];
        }

        return $rows;
    }
}