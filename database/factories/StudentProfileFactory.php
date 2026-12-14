<?php

namespace Database\Factories;

use App\Enums\AcademicStatus;
use App\Models\Career;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StudentProfile>
 */
class StudentProfileFactory extends Factory
{
    protected $model = StudentProfile::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->student(),
            'student_number' => fake()->unique()->numerify('##########'),
            'career_id' => Career::factory(),
            'education_level_id' => null,
            'academic_status' => AcademicStatus::Active,
        ];
    }

    public function forCareer(int $careerId): static
    {
        return $this->state(fn (array $attributes) => [
            'career_id' => $careerId,
        ]);
    }

    public function numbered(?string $studentNumber): static
    {
        return $this->state(fn (array $attributes) => [
            'student_number' => $studentNumber,
        ]);
    }

    /**
     * Active shell without curriculum / term anchor (cohort-advance without_anchor).
     */
    public function withoutAnchor(): static
    {
        return $this->state(fn (array $attributes) => [
            'academic_status' => AcademicStatus::Active,
            'curriculum_id' => null,
            'current_term' => null,
            'term_academic_period_id' => null,
            'entry_academic_period_id' => null,
            'education_level_id' => null,
        ]);
    }

    /**
     * Deterministic demo matrícula scoped by entry period, career, and sequence.
     */
    public static function demoStudentNumber(
        string $entryCode,
        string $careerCode,
        int $scenarioOffset,
        int $index,
    ): string {
        $year = substr(preg_replace('/\D/', '', $entryCode) ?: '2026', 0, 4);
        $careerHash = str_pad((string) (crc32($careerCode) % 90 + 10), 2, '0', STR_PAD_LEFT);
        $seq = str_pad((string) ($scenarioOffset + $index), 3, '0', STR_PAD_LEFT);

        return "{$year}{$careerHash}{$seq}";
    }
}
