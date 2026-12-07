<?php

namespace Database\Seeders\Concerns;

use App\Enums\AcademicStatus;
use App\Enums\UserType;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\UserRoles;

trait CreatesRegisteredStudents
{
    use ResolvesDemoCatalog;

    /**
     * Create (or reuse) a student user, profile, and run registerStudent.
     *
     * @return StudentProfile|null Null when career or entry period is missing.
     */
    protected function createRegisteredStudent(
        string $email,
        string $firstName,
        string $lastName,
        AcademicPeriod $entry,
        int $currentTerm = 1,
        ?string $studentNumber = null,
        ?int $careerId = null,
    ): ?StudentProfile {
        $careerId ??= $this->ticCareerId();

        if ($careerId === null) {
            return null;
        }

        $user = $this->ensureDemoUser($email, UserRoles::STUDENT, [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'user_type' => UserType::Academic,
        ]);

        $profile = StudentProfile::query()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'career_id' => $careerId,
                'student_number' => $studentNumber,
                'academic_status' => AcademicStatus::Active,
            ],
        );

        if ($profile->term_academic_period_id !== null && $profile->curriculum_id !== null) {
            return $profile->fresh(['user', 'curriculum.stages']);
        }

        $registered = $this->lifecycle()->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
            'current_term' => $currentTerm,
        ]);

        return $registered->fresh(['user', 'curriculum.stages']);
    }

    /**
     * Active profile without curriculum/anchor (cohort-advance without_anchor cases).
     */
    protected function createUnanchoredStudent(
        string $email,
        string $firstName,
        string $lastName,
        ?int $careerId = null,
    ): ?StudentProfile {
        $careerId ??= $this->ticCareerId();

        if ($careerId === null) {
            return null;
        }

        $user = $this->ensureDemoUser($email, UserRoles::STUDENT, [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'user_type' => UserType::Academic,
        ]);

        return StudentProfile::query()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'career_id' => $careerId,
                'academic_status' => AcademicStatus::Active,
                'curriculum_id' => null,
                'current_term' => null,
                'term_academic_period_id' => null,
                'entry_academic_period_id' => null,
            ],
        )->fresh(['user']);
    }
}
