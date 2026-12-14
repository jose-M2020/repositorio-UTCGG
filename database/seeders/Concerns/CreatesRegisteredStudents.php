<?php

namespace Database\Seeders\Concerns;

use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\UserRoles;
use Database\Factories\StudentProfileFactory;

trait CreatesRegisteredStudents
{
    use ResolvesDemoCatalog;

    /**
     * Bulk demo student via UserFactory::demoStudent + StudentLifecycle::registerStudent.
     */
    protected function createDemoRegisteredStudent(
        string $scenarioSlug,
        string $careerCode,
        int $careerId,
        AcademicPeriod $entry,
        int $index,
        int $currentTerm = 1,
        int $scenarioOffset = 0,
    ): ?StudentProfile {
        $draft = User::factory()->demoStudent($scenarioSlug, $careerCode, $index)->make();

        return $this->persistRegisteredStudent(
            $draft,
            $entry,
            $currentTerm,
            StudentProfileFactory::demoStudentNumber($entry->code, $careerCode, $scenarioOffset, $index),
            $careerId,
        );
    }

    /**
     * Fixed login demo student (e.g. alumno@example.com) — not Faker.
     */
    protected function createFixedRegisteredStudent(
        string $email,
        string $firstName,
        string $lastName,
        AcademicPeriod $entry,
        int $careerId,
        int $currentTerm = 1,
        ?string $studentNumber = null,
    ): ?StudentProfile {
        $draft = User::factory()->fixedDemo($email, $firstName, $lastName)->make();

        return $this->persistRegisteredStudent(
            $draft,
            $entry,
            $currentTerm,
            $studentNumber,
            $careerId,
        );
    }

    /**
     * Bulk unanchored demo student via UserFactory::demoStudent.
     */
    protected function createDemoUnanchoredStudent(
        string $scenarioSlug,
        string $careerCode,
        int $careerId,
        int $index,
    ): ?StudentProfile {
        $draft = User::factory()->demoStudent($scenarioSlug, $careerCode, $index)->make();

        return $this->persistUnanchoredStudent($draft, $careerId);
    }

    private function persistRegisteredStudent(
        User $draft,
        AcademicPeriod $entry,
        int $currentTerm,
        ?string $studentNumber,
        int $careerId,
    ): ?StudentProfile {
        $user = $this->ensureDemoUser($draft->email, UserRoles::STUDENT, [
            'first_name' => $draft->first_name,
            'last_name' => $draft->last_name,
            'second_last_name' => $draft->second_last_name,
            'user_type' => $draft->user_type,
        ]);

        $profile = StudentProfile::query()->where('user_id', $user->id)->first();

        if ($profile === null) {
            $profile = StudentProfile::factory()
                ->for($user)
                ->forCareer($careerId)
                ->numbered($studentNumber)
                ->create([
                    'academic_status' => AcademicStatus::Active,
                ]);
        } else {
            $profile->fill([
                'career_id' => $careerId,
                'student_number' => $studentNumber,
                'academic_status' => AcademicStatus::Active,
            ])->save();
        }

        $profile = $profile->fresh(['user', 'curriculum.stages']);

        if ($profile->term_academic_period_id !== null && $profile->curriculum_id !== null) {
            return $profile;
        }

        return $this->lifecycle()->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => $currentTerm,
        ])->fresh(['user', 'curriculum.stages']);
    }

    private function persistUnanchoredStudent(User $draft, int $careerId): ?StudentProfile
    {
        $user = $this->ensureDemoUser($draft->email, UserRoles::STUDENT, [
            'first_name' => $draft->first_name,
            'last_name' => $draft->last_name,
            'second_last_name' => $draft->second_last_name,
            'user_type' => $draft->user_type,
        ]);

        $profile = StudentProfile::query()->where('user_id', $user->id)->first();

        if ($profile === null) {
            return StudentProfile::factory()
                ->for($user)
                ->forCareer($careerId)
                ->withoutAnchor()
                ->create()
                ->fresh(['user']);
        }

        $profile->fill([
            'career_id' => $careerId,
            'academic_status' => AcademicStatus::Active,
            'curriculum_id' => null,
            'current_term' => null,
            'term_academic_period_id' => null,
            'entry_academic_period_id' => null,
            'education_level_id' => null,
        ])->save();

        return $profile->fresh(['user']);
    }
}
