<?php

namespace Database\Seeders\Concerns;

use App\Enums\AcademicStatus;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\UserRoles;
use Database\Factories\StudentProfileFactory;
use Database\Seeders\Demo\Academic\CohortAdvanceDemoSeeder;
use Database\Seeders\Demo\Support\DemoCalendar;
use RuntimeException;

trait CreatesRegisteredStudents
{
    use ResolvesDemoCatalog;

    /**
     * Bulk demo student via UserFactory::demoStudent + StudentLifecycle::registerStudent,
     * registered on term 1 of its generation's entry (DemoCalendar::entryFor) and
     * moved forward period by period (see walkStudent).
     *
     * @param  int|null  $untilTerm  Stop on this term (for a status change); null = up to the historic period
     */
    protected function createDemoRegisteredStudent(
        string $scenarioSlug,
        string $careerCode,
        int $careerId,
        AcademicPeriod $entry,
        int $index,
        int $scenarioOffset = 0,
        ?int $untilTerm = null,
        bool $delayed = false,
    ): ?StudentProfile {
        $draft = User::factory()->demoStudent($scenarioSlug, $careerCode, $index)->make();

        return $this->persistRegisteredStudent(
            $draft,
            $entry,
            StudentProfileFactory::demoStudentNumber($entry->code, $careerCode, $scenarioOffset, $index),
            $careerId,
            $untilTerm,
            $delayed,
        );
    }

    /**
     * Fixed login demo student (e.g. alumno@example.com) — not Faker.
     */
    protected function createFixedRegisteredStudent(
        string $email,
        string $firstName,
        string $lastName,
        int $careerId,
        AcademicPeriod $entry,
        ?string $studentNumber = null,
    ): ?StudentProfile {
        $draft = User::factory()->fixedDemo($email, $firstName, $lastName)->make();

        return $this->persistRegisteredStudent(
            $draft,
            $entry,
            $studentNumber,
            $careerId,
        );
    }

    /** Academic period the student's current term is confirmed for. */
    protected function anchorPeriod(StudentProfile $profile): AcademicPeriod
    {
        return AcademicPeriod::query()->findOrFail($profile->term_academic_period_id);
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
        ?string $studentNumber,
        int $careerId,
        ?int $untilTerm = null,
        bool $delayed = false,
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

        $profile = $this->lifecycle()->registerStudent($profile, null, [
            'entry_academic_period_id' => $entry->id,
        ]);

        if ($delayed) {
            CohortAdvanceDemoSeeder::markDelayed($profile->id);
        }

        return $this->walkStudent($profile, $entry, $untilTerm)->fresh(['user', 'curriculum.stages']);
    }

    /**
     * Moves the student one term per academic period, as each period's cohort
     * advance would, up to $untilTerm or, by default, as far as the historic
     * period; CohortAdvanceDemoSeeder takes everyone on to the reference period
     * later. Generations that enter after the historic period stay on term 1 of
     * their entry until then.
     */
    private function walkStudent(StudentProfile $profile, AcademicPeriod $entry, ?int $untilTerm): StudentProfile
    {
        $historic = DemoCalendar::historic();
        $target = $untilTerm === null ? $historic : DemoCalendar::periodOfTerm($entry, $untilTerm);

        if ($target->sequence > $historic->sequence) {
            throw new RuntimeException(sprintf(
                'Generation %s reaches term %d in %s, after the historic period %s; status changes must happen by then.',
                $profile->generation,
                $untilTerm,
                $target->code,
                $historic->code,
            ));
        }

        $periods = AcademicPeriod::query()
            ->where('sequence', '>', $entry->sequence)
            ->where('sequence', '<=', $target->sequence)
            ->orderBy('sequence')
            ->get();

        foreach ($periods as $period) {
            $profile = $this->lifecycle()->advanceTerm(
                $profile,
                (int) $profile->current_term + 1,
                $period,
                StudentTermChangeReason::CohortAdvance,
            );
        }

        return $profile;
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
