<?php

namespace Database\Seeders\Demo\Academic;

use App\Models\Career;
use App\Models\Curriculum;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Services\Academic\CurriculumService;
use Database\Seeders\Demo\Support\DemoProjectSlot;
use Illuminate\Database\Seeder;

/**
 * Dev-only example curriculum seeded per career: TSU terms 1–6, Ingeniería
 * 7–12, and one project requirement per DemoProjectSlot. Production plans
 * are configured in the UI.
 */
class DevelopmentCurriculumSeeder extends Seeder
{
    private const TERMS_PER_STAGE = 6;

    /**
     * @param  list<string>  $careerCodes
     */
    public function run(array $careerCodes = ['TIC']): void
    {
        $tsu = EducationLevel::query()->where('code', 'TSU')->first();
        $ing = EducationLevel::query()->where('code', 'engineering')->first();
        $typeIds = ProjectType::query()->pluck('id', 'code');

        if ($tsu === null || ! $typeIds->has('integrative') || ! $typeIds->has('internship')) {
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
                'total_terms' => self::TERMS_PER_STAGE,
                'degree_title' => "TSU en {$career->name}",
            ]);

            if ($ing !== null) {
                $service->addStage($curriculum->fresh(['stages']), [
                    'education_level_id' => $ing->id,
                    'total_terms' => self::TERMS_PER_STAGE,
                    'degree_title' => "Ingeniería en {$career->name}",
                ]);
            }

            $curriculum->refresh()->load('stages');

            foreach (DemoProjectSlot::withPeriod() as $slot) {
                if ($slot->term() > $curriculum->last_term_number) {
                    continue;
                }

                $service->addRequirement($curriculum, [
                    'project_type_id' => $typeIds[$slot->projectTypeCode()],
                    'term_number' => $slot->term(),
                ]);
            }
        }
    }
}
