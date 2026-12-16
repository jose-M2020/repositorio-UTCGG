<?php

namespace App\Services\Academic;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\CurriculumRequirement;
use App\Models\CurriculumStage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CurriculumService
{
    /**
     * @param  array{name: string, applies_from?: string|null, is_active?: bool}  $data
     */
    public function createCurriculum(Career $career, array $data): Curriculum
    {
        return Curriculum::query()->create([
            'career_id' => $career->id,
            'name' => trim($data['name']),
            'applies_from' => $data['applies_from'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);
    }

    /**
     * @param  array{name?: string, applies_from?: string|null, is_active?: bool}  $data
     */
    public function updateCurriculum(Curriculum $curriculum, array $data): Curriculum
    {
        $curriculum->fill([
            'name' => array_key_exists('name', $data) ? trim((string) $data['name']) : $curriculum->name,
            'applies_from' => array_key_exists('applies_from', $data) ? $data['applies_from'] : $curriculum->applies_from,
            'is_active' => array_key_exists('is_active', $data) ? (bool) $data['is_active'] : $curriculum->is_active,
        ]);
        $curriculum->save();

        return $curriculum->refresh();
    }

    /**
     * @param  array{education_level_id: int, total_terms: int, degree_title?: string|null}  $data
     */
    public function addStage(Curriculum $curriculum, array $data): CurriculumStage
    {
        return DB::transaction(function () use ($curriculum, $data): CurriculumStage {
            $curriculum->load('stages');

            if ($curriculum->stages->contains('education_level_id', (int) $data['education_level_id'])) {
                throw ValidationException::withMessages([
                    'education_level_id' => 'Ese nivel ya existe en este plan.',
                ]);
            }

            $position = $curriculum->stages->count() + 1;
            $firstTermNumber = 1;

            if ($position > 1) {
                $previous = $curriculum->stages->sortByDesc('position')->first();
                $firstTermNumber = $previous->last_term_number + 1;
            }

            return CurriculumStage::query()->create([
                'curriculum_id' => $curriculum->id,
                'education_level_id' => (int) $data['education_level_id'],
                'position' => $position,
                'first_term_number' => $firstTermNumber,
                'total_terms' => (int) $data['total_terms'],
                'degree_title' => $data['degree_title'] ?? null,
            ]);
        });
    }

    /**
     * @param  array{total_terms?: int, degree_title?: string|null, education_level_id?: int}  $data
     */
    public function updateStage(CurriculumStage $stage, array $data): CurriculumStage
    {
        $curriculum = $stage->curriculum()->with(['stages', 'requirements'])->firstOrFail();

        if ($curriculum->hasAssignedStudents() && array_key_exists('total_terms', $data)
            && (int) $data['total_terms'] !== $stage->total_terms) {
            throw ValidationException::withMessages([
                'total_terms' => 'No se puede cambiar la duración: el plan tiene alumnos asignados. Crea una versión nueva.',
            ]);
        }

        if (array_key_exists('education_level_id', $data)
            && (int) $data['education_level_id'] !== $stage->education_level_id) {
            $duplicate = $curriculum->stages
                ->where('education_level_id', (int) $data['education_level_id'])
                ->where('id', '!=', $stage->id)
                ->isNotEmpty();

            if ($duplicate) {
                throw ValidationException::withMessages([
                    'education_level_id' => 'Ese nivel ya existe en este plan.',
                ]);
            }
        }

        if (array_key_exists('total_terms', $data)) {
            $this->assertNoRequirementsBlockingStageShrink(
                $curriculum,
                $stage,
                (int) $data['total_terms'],
            );
        }

        return DB::transaction(function () use ($stage, $curriculum, $data): CurriculumStage {
            $stage->fill([
                'education_level_id' => $data['education_level_id'] ?? $stage->education_level_id,
                'total_terms' => $data['total_terms'] ?? $stage->total_terms,
                'degree_title' => array_key_exists('degree_title', $data) ? $data['degree_title'] : $stage->degree_title,
            ]);
            $stage->save();

            $this->resequenceStages($curriculum->fresh(['stages']));

            return $stage->refresh();
        });
    }

    public function deleteStage(CurriculumStage $stage): void
    {
        $curriculum = $stage->curriculum()->with(['stages', 'requirements'])->firstOrFail();

        if ($curriculum->hasAssignedStudents()) {
            throw ValidationException::withMessages([
                'stage' => 'No se puede eliminar una etapa: el plan tiene alumnos asignados.',
            ]);
        }

        $this->assertNoRequirementsBlockingStageRemoval($curriculum, $stage);

        DB::transaction(function () use ($stage, $curriculum): void {
            $stage->delete();
            $this->resequenceStages($curriculum->fresh(['stages']));
        });
    }

    /**
     * @param  array{project_type_id: int, term_number: int, is_mandatory?: bool, notes?: string|null}  $data
     */
    public function addRequirement(Curriculum $curriculum, array $data): CurriculumRequirement
    {
        $curriculum->load('stages');
        $lastTerm = $curriculum->last_term_number;

        if ($lastTerm < 1) {
            throw ValidationException::withMessages([
                'term_number' => 'El plan necesita al menos una etapa antes de agregar requisitos.',
            ]);
        }

        $termNumber = (int) $data['term_number'];

        if ($termNumber < 1 || $termNumber > $lastTerm) {
            throw ValidationException::withMessages([
                'term_number' => "El cuatrimestre debe estar entre 1 y {$lastTerm}.",
            ]);
        }

        return CurriculumRequirement::query()->create([
            'curriculum_id' => $curriculum->id,
            'project_type_id' => (int) $data['project_type_id'],
            'term_number' => $termNumber,
            'is_mandatory' => $data['is_mandatory'] ?? true,
            'notes' => $data['notes'] ?? null,
        ]);
    }

    /**
     * @param  array{project_type_id?: int, term_number?: int, is_mandatory?: bool, notes?: string|null}  $data
     */
    public function updateRequirement(CurriculumRequirement $requirement, array $data): CurriculumRequirement
    {
        $curriculum = $requirement->curriculum()->with('stages')->firstOrFail();
        $lastTerm = $curriculum->last_term_number;
        $termNumber = (int) ($data['term_number'] ?? $requirement->term_number);

        if ($termNumber < 1 || $termNumber > $lastTerm) {
            throw ValidationException::withMessages([
                'term_number' => "El cuatrimestre debe estar entre 1 y {$lastTerm}.",
            ]);
        }

        $requirement->fill([
            'project_type_id' => $data['project_type_id'] ?? $requirement->project_type_id,
            'term_number' => $termNumber,
            'is_mandatory' => array_key_exists('is_mandatory', $data) ? (bool) $data['is_mandatory'] : $requirement->is_mandatory,
            'notes' => array_key_exists('notes', $data) ? $data['notes'] : $requirement->notes,
        ]);
        $requirement->save();

        return $requirement->refresh();
    }

    public function deleteRequirement(CurriculumRequirement $requirement): void
    {
        $requirement->delete();
    }

    public function deleteCurriculum(Curriculum $curriculum): void
    {
        if ($curriculum->hasAssignedStudents()) {
            throw ValidationException::withMessages([
                'curriculum' => 'No se puede eliminar un plan con alumnos asignados.',
            ]);
        }

        $curriculum->delete();
    }

    private function resequenceStages(Curriculum $curriculum): void
    {
        $stages = $curriculum->stages()->orderBy('position')->get();
        $firstTerm = 1;
        $position = 1;

        foreach ($stages as $stage) {
            $stage->update([
                'position' => $position,
                'first_term_number' => $firstTerm,
            ]);
            $firstTerm = $stage->fresh()->last_term_number + 1;
            $position++;
        }
    }

    /**
     * Policy A: refuse stage removal when requirements would become invalid or lose their stage range.
     */
    private function assertNoRequirementsBlockingStageRemoval(
        Curriculum $curriculum,
        CurriculumStage $stage,
    ): void {
        $inStage = $curriculum->requirements->filter(
            fn (CurriculumRequirement $requirement): bool => $stage->containsTerm($requirement->term_number),
        );

        if ($inStage->isNotEmpty()) {
            throw ValidationException::withMessages([
                'stage' => sprintf(
                    'No se puede eliminar la etapa: hay %d requisito(s) en cua. %d–%d. Elimínalos o muévelos antes.',
                    $inStage->count(),
                    $stage->first_term_number,
                    $stage->last_term_number,
                ),
            ]);
        }

        $newLastTerm = $curriculum->last_term_number - $stage->total_terms;
        $outOfPlan = $curriculum->requirements->filter(
            fn (CurriculumRequirement $requirement): bool => $requirement->term_number > $newLastTerm,
        );

        if ($outOfPlan->isNotEmpty()) {
            throw ValidationException::withMessages([
                'stage' => sprintf(
                    'No se puede eliminar la etapa: %d requisito(s) quedarían fuera del plan (cua. > %d). Elimínalos o muévelos antes.',
                    $outOfPlan->count(),
                    $newLastTerm,
                ),
            ]);
        }
    }

    /**
     * Policy A: refuse shrinking a stage when requirements sit in the cut terms or would leave the plan.
     */
    private function assertNoRequirementsBlockingStageShrink(
        Curriculum $curriculum,
        CurriculumStage $stage,
        int $newTotalTerms,
    ): void {
        if ($newTotalTerms >= $stage->total_terms) {
            return;
        }

        $cutFrom = $stage->first_term_number + $newTotalTerms;
        $cutTo = $stage->last_term_number;
        $inCutRange = $curriculum->requirements->filter(
            fn (CurriculumRequirement $requirement): bool => $requirement->term_number >= $cutFrom
                && $requirement->term_number <= $cutTo,
        );

        if ($inCutRange->isNotEmpty()) {
            throw ValidationException::withMessages([
                'total_terms' => sprintf(
                    'No se puede reducir la duración: hay %d requisito(s) en cua. %d–%d. Elimínalos o muévelos antes.',
                    $inCutRange->count(),
                    $cutFrom,
                    $cutTo,
                ),
            ]);
        }

        $delta = $stage->total_terms - $newTotalTerms;
        $newLastTerm = $curriculum->last_term_number - $delta;
        $outOfPlan = $curriculum->requirements->filter(
            fn (CurriculumRequirement $requirement): bool => $requirement->term_number > $newLastTerm,
        );

        if ($outOfPlan->isNotEmpty()) {
            throw ValidationException::withMessages([
                'total_terms' => sprintf(
                    'No se puede reducir la duración: %d requisito(s) quedarían fuera del plan (cua. > %d). Elimínalos o muévelos antes.',
                    $outOfPlan->count(),
                    $newLastTerm,
                ),
            ]);
        }
    }
}
