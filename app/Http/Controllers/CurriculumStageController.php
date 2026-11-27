<?php

namespace App\Http\Controllers;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\CurriculumStage;
use App\Services\Academic\CurriculumService;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CurriculumStageController extends Controller implements HasMiddleware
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

        $validated = $request->validate([
            'education_level_id' => [
                'required',
                'integer',
                Rule::exists('education_levels', 'id')->where(fn ($query) => $query->where('is_active', true)),
            ],
            'total_terms' => ['required', 'integer', 'min:1', 'max:20'],
            'degree_title' => ['nullable', 'string', 'max:160'],
        ]);

        try {
            $this->curricula->addStage($curriculum, $validated);
        } catch (ValidationException $exception) {
            throw $exception;
        }

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Etapa agregada al plan.');
    }

    public function update(
        Request $request,
        Career $career,
        Curriculum $curriculum,
        CurriculumStage $stage,
    ): RedirectResponse {
        $this->assertBelongs($career, $curriculum, $stage);

        $validated = $request->validate([
            'education_level_id' => [
                'sometimes',
                'integer',
                Rule::exists('education_levels', 'id'),
            ],
            'total_terms' => ['sometimes', 'integer', 'min:1', 'max:20'],
            'degree_title' => ['nullable', 'string', 'max:160'],
        ]);

        $this->curricula->updateStage($stage, $validated);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Etapa actualizada.');
    }

    public function destroy(Career $career, Curriculum $curriculum, CurriculumStage $stage): RedirectResponse
    {
        $this->assertBelongs($career, $curriculum, $stage);

        try {
            $this->curricula->deleteStage($stage);
        } catch (ValidationException $exception) {
            return redirect()
                ->route('careers.curricula.index', $career)
                ->with('error', collect($exception->errors())->flatten()->first());
        }

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Etapa eliminada.');
    }

    private function assertBelongs(Career $career, Curriculum $curriculum, ?CurriculumStage $stage = null): void
    {
        abort_unless($curriculum->career_id === $career->id, 404);

        if ($stage !== null) {
            abort_unless($stage->curriculum_id === $curriculum->id, 404);
        }
    }
}
