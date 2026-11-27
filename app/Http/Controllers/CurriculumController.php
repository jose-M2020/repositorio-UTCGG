<?php

namespace App\Http\Controllers;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Services\Academic\CurriculumService;
use App\Support\Permissions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CurriculumController extends Controller implements HasMiddleware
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

    public function index(Career $career): Response
    {
        $career->load([
            'curricula' => fn ($query) => $query
                ->with([
                    'stages.educationLevel:id,code,name',
                    'requirements.projectType:id,code,name',
                ])
                ->orderByDesc('is_active')
                ->orderByDesc('applies_from')
                ->orderBy('name'),
        ]);

        return Inertia::render('panel/careers/curricula/index', [
            'career' => [
                'id' => $career->id,
                'code' => $career->code,
                'name' => $career->name,
            ],
            'curricula' => $career->curricula->map(fn (Curriculum $curriculum): array => $this->serializeCurriculum($curriculum))->values()->all(),
            'educationLevels' => EducationLevel::query()->active()->ordered()->get(['id', 'code', 'name'])
                ->map(fn (EducationLevel $level): array => [
                    'id' => $level->id,
                    'code' => $level->code,
                    'name' => $level->name,
                ])->values()->all(),
            'projectTypes' => ProjectType::query()->active()->ordered()->get(['id', 'code', 'name'])
                ->map(fn (ProjectType $type): array => [
                    'id' => $type->id,
                    'code' => $type->code,
                    'name' => $type->name,
                ])->values()->all(),
        ]);
    }

    public function store(Request $request, Career $career): RedirectResponse
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('curricula', 'name')->where(fn ($query) => $query->where('career_id', $career->id)),
            ],
            'applies_from' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $this->curricula->createCurriculum($career, $validated);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Plan de estudios creado.');
    }

    public function update(Request $request, Career $career, Curriculum $curriculum): RedirectResponse
    {
        $this->assertCurriculumBelongsToCareer($career, $curriculum);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('curricula', 'name')
                    ->where(fn ($query) => $query->where('career_id', $career->id))
                    ->ignore($curriculum->id),
            ],
            'applies_from' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $this->curricula->updateCurriculum($curriculum, $validated);

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Plan de estudios actualizado.');
    }

    public function destroy(Career $career, Curriculum $curriculum): RedirectResponse
    {
        $this->assertCurriculumBelongsToCareer($career, $curriculum);

        try {
            $this->curricula->deleteCurriculum($curriculum);
        } catch (ValidationException $exception) {
            return redirect()
                ->route('careers.curricula.index', $career)
                ->with('error', collect($exception->errors())->flatten()->first());
        }

        return redirect()
            ->route('careers.curricula.index', $career)
            ->with('status', 'Plan de estudios eliminado.');
    }

    private function assertCurriculumBelongsToCareer(Career $career, Curriculum $curriculum): void
    {
        abort_unless($curriculum->career_id === $career->id, 404);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeCurriculum(Curriculum $curriculum): array
    {
        return [
            'id' => $curriculum->id,
            'name' => $curriculum->name,
            'applies_from' => $curriculum->applies_from?->toDateString(),
            'is_active' => $curriculum->is_active,
            'total_terms' => $curriculum->total_terms,
            'last_term_number' => $curriculum->last_term_number,
            'has_students' => $curriculum->hasAssignedStudents(),
            'stages' => $curriculum->stages->map(fn ($stage): array => [
                'id' => $stage->id,
                'position' => $stage->position,
                'education_level_id' => $stage->education_level_id,
                'education_level' => [
                    'id' => $stage->educationLevel->id,
                    'code' => $stage->educationLevel->code,
                    'name' => $stage->educationLevel->name,
                ],
                'first_term_number' => $stage->first_term_number,
                'total_terms' => $stage->total_terms,
                'last_term_number' => $stage->last_term_number,
                'degree_title' => $stage->degree_title,
            ])->values()->all(),
            'requirements' => $curriculum->requirements->map(fn ($requirement): array => [
                'id' => $requirement->id,
                'project_type_id' => $requirement->project_type_id,
                'project_type' => [
                    'id' => $requirement->projectType->id,
                    'code' => $requirement->projectType->code,
                    'name' => $requirement->projectType->name,
                ],
                'term_number' => $requirement->term_number,
                'is_mandatory' => $requirement->is_mandatory,
                'notes' => $requirement->notes,
            ])->values()->all(),
        ];
    }
}
