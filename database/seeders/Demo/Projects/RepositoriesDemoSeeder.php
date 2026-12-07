<?php

namespace Database\Seeders\Demo\Projects;

use App\Models\File;
use App\Models\ProjectPeriod;
use App\Models\Repository;
use App\Models\User;
use App\Support\UserRoles;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Illuminate\Database\Seeder;

/**
 * Dev-only sample repositories with members (not for production).
 */
class RepositoriesDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    public function run(): void
    {
        $ticCareerId = $this->ticCareerId();
        $integrativeId = $this->projectTypeId('integrative');
        $internshipId = $this->projectTypeId('internship');

        if ($ticCareerId === null || $integrativeId === null) {
            $this->command?->warn('RepositoriesDemoSeeder skipped: missing career or project type.');

            return;
        }

        $projectPeriodId = ProjectPeriod::query()
            ->where('project_type_id', $integrativeId)
            ->orderByDesc('id')
            ->value('id');

        $admin = User::query()->where('email', 'admin@example.com')->first();
        $student = User::query()->where('email', 'alumno@example.com')->first();
        $teacher = User::query()->where('email', 'docente@example.com')->first();

        $memberIds = User::query()
            ->role(UserRoles::STUDENT)
            ->limit(8)
            ->pluck('id');

        $specs = [
            [
                'title' => 'Demo Integradora TIC — Cohorte fresca',
                'project_type_id' => $integrativeId,
                'slug' => 'demo-integradora-tic-cohorte-fresca',
            ],
            [
                'title' => 'Demo Estadía TIC — Asesor empresarial pendiente',
                'project_type_id' => $internshipId ?? $integrativeId,
                'slug' => 'demo-estadia-tic-ba-pendiente',
            ],
            [
                'title' => 'Demo Integradora TIC — Cupos de asesores',
                'project_type_id' => $integrativeId,
                'slug' => 'demo-integradora-tic-cupos',
            ],
        ];

        foreach ($specs as $spec) {
            $repository = Repository::query()->updateOrCreate(
                ['slug' => $spec['slug']],
                [
                    'title' => $spec['title'],
                    'description' => 'Repositorio de demostración para pruebas locales.',
                    'keywords' => 'demo, tic, seeder',
                    'is_public' => true,
                    'career_id' => $ticCareerId,
                    'project_type_id' => $spec['project_type_id'],
                    'project_period_id' => $projectPeriodId,
                    'generation' => '2026',
                    'created_by' => $admin?->fullName() ?? 'Demo Seeder',
                ],
            );

            $attach = collect([$admin?->id, $student?->id, $teacher?->id])
                ->merge($memberIds)
                ->filter()
                ->unique()
                ->values()
                ->all();

            if ($attach !== []) {
                $repository->users()->syncWithoutDetaching($attach);
            }

            if ($repository->files()->doesntExist()) {
                File::factory()->create([
                    'repository_id' => $repository->id,
                ]);
            }
        }
    }
}
