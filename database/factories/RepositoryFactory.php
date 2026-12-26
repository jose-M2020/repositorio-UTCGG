<?php

namespace Database\Factories;

use App\Models\Career;
use App\Models\Company;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Models\Repository;
use Faker\Factory as FakerFactory;
use Faker\Generator;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Repository>
 */
class RepositoryFactory extends Factory
{
    protected $model = Repository::class;

    /** One shared es_ES instance for demo(): each new one keeps its realText corpus in memory. */
    private static ?Generator $demoFaker = null;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(3);
        $careerCode = fake()->randomElement(['TIC', 'ER', 'MM', 'MI', 'G', 'LI', 'PA', 'GCH', 'GDT']);
        $projectTypeCode = fake()->randomElement(['integrative', 'internship', 'special_project']);
        $academicDegreeCode = fake()->randomElement(['TSU', 'engineering']);

        $careerId = Career::query()->where('code', $careerCode)->value('id');
        $projectTypeId = ProjectType::query()->where('code', $projectTypeCode)->value('id');
        $educationLevelId = EducationLevel::query()->where('code', $academicDegreeCode)->value('id');

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'description' => fake()->paragraph(),
            'keywords' => implode(', ', fake()->words(4)),
            'is_public' => true,
            'career_id' => $careerId,
            'project_type_id' => $projectTypeId,
            'education_level_id' => $educationLevelId,
            'company_id' => null,
            'generation' => (string) fake()->numberBetween(2020, 2026),
            'created_by' => fake()->firstName(),
        ];
    }

    /**
     * Stable, readable demo content (title, slug, description, keywords).
     * The same $seedKey always gives the same repository, so re-seeds match.
     */
    public function demo(string $seedKey): static
    {
        return $this->state(function () use ($seedKey): array {
            $faker = self::$demoFaker ??= FakerFactory::create('es_ES');
            $faker->seed(crc32($seedKey));

            $title = sprintf(
                '%s %s %s',
                $faker->randomElement(['Sistema de gestión de', 'Plataforma web para', 'Aplicación móvil de', 'Prototipo de', 'Automatización de', 'Monitoreo de']),
                $faker->randomElement(['inventarios', 'citas médicas', 'energía solar', 'residuos', 'control escolar', 'mantenimiento industrial', 'pedidos de cafetería', 'riego agrícola', 'asistencia', 'turismo local']),
                $faker->randomElement(['en PyMEs', 'para la universidad', 'en la región', 'con IoT', 'en tiempo real', 'para comunidades rurales']),
            );

            return [
                'title' => $title,
                'slug' => Str::slug($title).'-'.substr(md5($seedKey), 0, 6),
                'description' => $faker->realText(400),
                'keywords' => implode(', ', $faker->randomElements(
                    ['web', 'móvil', 'iot', 'energía', 'logística', 'gestión', 'datos', 'automatización', 'sustentabilidad', 'servicio'],
                    4,
                )),
            ];
        });
    }

    public function withCompany(): static
    {
        return $this->state(fn (): array => [
            'company_id' => Company::factory(),
        ]);
    }

    public function private(): static
    {
        return $this->state(fn (): array => ['is_public' => false]);
    }
}
