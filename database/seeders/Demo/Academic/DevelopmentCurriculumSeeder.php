<?php

namespace Database\Seeders\Demo\Academic;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Services\Academic\CurriculumService;
use Illuminate\Database\Seeder;

/**
 * Dev-only example curriculum seeded per career. Production plans are configured in the UI.
 */
class DevelopmentCurriculumSeeder extends Seeder
{
    /**
     * @param  list<string>  $careerCodes
     */
    public function run(array $careerCodes = ['TIC']): void
    {
        $tsu = EducationLevel::query()->where('code', 'TSU')->first();
        $ing = EducationLevel::query()->where('code', 'engineering')->first();
        $integrative = ProjectType::query()->where('code', 'integrative')->first();
        $internship = ProjectType::query()->where('code', 'internship')->first();

        if ($tsu === null || $integrative === null || $internship === null) {
            return;
        }

        $careers = Career::query()->whereIn('code', $careerCodes)->get();
        $service = app(CurriculumService::class);

        foreach ($careers as $career) {
            if (Curriculum::query()->where('career_id', $career->id)->where('name', 'Plan ejemplo 2022')->exists()) {
                continue;
            }

            $curriculum = $service->createCurriculum($career, [
                'name' => 'Plan ejemplo 2022',
                'applies_from' => '2022-09-01',
                'is_active' => true,
            ]);

            $service->addStage($curriculum, [
                'education_level_id' => $tsu->id,
                'total_terms' => 6,
                'degree_title' => "TSU en {$career->name}",
            ]);

            if ($ing !== null) {
                $service->addStage($curriculum->fresh(['stages']), [
                    'education_level_id' => $ing->id,
                    'total_terms' => 6,
                    'degree_title' => "Ingeniería en {$career->name}",
                ]);
            }

            $curriculum->refresh()->load('stages');

            $service->addRequirement($curriculum, [
                'project_type_id' => $integrative->id,
                'term_number' => 6,
            ]);

            if ($ing !== null) {
                $service->addRequirement($curriculum, [
                    'project_type_id' => $integrative->id,
                    'term_number' => 9,
                ]);
                $service->addRequirement($curriculum, [
                    'project_type_id' => $internship->id,
                    'term_number' => 12,
                ]);
            } else {
                $service->addRequirement($curriculum, [
                    'project_type_id' => $internship->id,
                    'term_number' => 6,
                ]);
            }
        }
    }
}
