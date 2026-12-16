<?php

namespace App\Http\Controllers;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\CurriculumRequirement;
use App\Services\Academic\CurriculumService;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Validation\Rule;

class CurriculumRequirementController extends Controller implements HasMiddleware
{
    public function __construct(
        private readonly CurriculumService $curricula,
    ) {}

    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::CURRICULA_MANAGE)),
        ];
    }

    public function store(Request $request, Career $career, Curriculum $curriculum): RedirectResponse
    {
        $this->assertBelongs($career, $curriculum);

        $lastTerm = $curriculum->loadMissing('stages')->last_term_number;
        $maxTerm = max(1, $lastTerm);

        $validated = $request->validate([
            'project_type_id' => [
                'required',
                'integer',
                Rule::exists('project_types', 'id')->where(fn ($query) => $query->where('is_active', true)),
            ],
            'term_number' => [
                'required',
                'integer',
                'min:1',
                'max:'.$maxTerm,
                Rule::unique('curriculum_requirements', 'term_number')
                    ->where('curriculum_id', $curriculum->id)
                    ->where('project_type_id', $request->input('project_type_id')),
            ],
            'is_mandatory' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $this->curricula->addRequirement($curriculum, $validated);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Requisito agregado al plan.');
    }

    public function update(
        Request $request,
        Career $career,
        Curriculum $curriculum,
        CurriculumRequirement $requirement,
    ): RedirectResponse {
        $this->assertBelongs($career, $curriculum, $requirement);

        $lastTerm = $curriculum->loadMissing('stages')->last_term_number;
        $maxTerm = max(1, $lastTerm);
        $projectTypeId = $request->input('project_type_id', $requirement->project_type_id);

        $validated = $request->validate([
            'project_type_id' => [
                'sometimes',
                'integer',
                Rule::exists('project_types', 'id'),
            ],
            'term_number' => [
                'sometimes',
                'integer',
                'min:1',
                'max:'.$maxTerm,
                Rule::unique('curriculum_requirements', 'term_number')
                    ->where('curriculum_id', $curriculum->id)
                    ->where('project_type_id', $projectTypeId)
                    ->ignore($requirement->id),
            ],
            'is_mandatory' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $this->curricula->updateRequirement($requirement, $validated);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Requisito actualizado.');
    }

    public function destroy(
        Career $career,
        Curriculum $curriculum,
        CurriculumRequirement $requirement,
    ): RedirectResponse {
        $this->assertBelongs($career, $curriculum, $requirement);
        $this->curricula->deleteRequirement($requirement);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Requisito eliminado.');
    }

    private function assertBelongs(
        Career $career,
        Curriculum $curriculum,
        ?CurriculumRequirement $requirement = null,
    ): void {
        abort_unless($curriculum->career_id === $career->id, 404);

        if ($requirement !== null) {
            abort_unless($requirement->curriculum_id === $curriculum->id, 404);
        }
    }
}
