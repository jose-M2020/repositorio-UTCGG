<?php

namespace Database\Seeders\Institution;

use App\Models\ProjectType;
use Illuminate\Database\Seeder;

/**
 * Institution catalog: project types (also manageable from the UI).
 */
class ProjectTypeSeeder extends Seeder
{
    public function run(): void
    {
        $projectTypes = [
            [
                'code' => 'integrative',
                'name' => 'Integradora',
                'sort_order' => 10,
                'is_active' => true,
                'is_team_project' => true,
                'requires_term' => true,
                'requires_internship_flow' => false,
                'requires_business_advisor' => false,
                'requires_academic_advisor' => true,
                'has_open_team' => false,
            ],
            [
                'code' => 'internship',
                'name' => 'Estadía',
                'sort_order' => 20,
                'is_active' => true,
                'is_team_project' => false,
                'requires_term' => true,
                'requires_internship_flow' => true,
                'requires_business_advisor' => true,
                'requires_academic_advisor' => true,
                'has_open_team' => false,
            ],
            [
                'code' => 'special_project',
                'name' => 'Proyecto Especial',
                'sort_order' => 30,
                'is_active' => true,
                'is_team_project' => false,
                'requires_term' => false,
                'requires_internship_flow' => false,
                'requires_business_advisor' => false,
                'requires_academic_advisor' => false,
                'has_open_team' => true,
            ],
        ];

        foreach ($projectTypes as $projectType) {
            $code = $projectType['code'];
            unset($projectType['code']);

            ProjectType::query()->updateOrCreate(
                ['code' => $code],
                $projectType,
            );
        }
    }
}
