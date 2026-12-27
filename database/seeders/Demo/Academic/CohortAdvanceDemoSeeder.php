<?php

namespace Database\Seeders\Demo\Academic;

use App\Models\AcademicPeriod;
use App\Models\User;
use App\Services\Academic\AdvanceCohortTermService;
use Database\Seeders\Demo\Support\DemoCalendar;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Takes every active student from the historic period to the reference one
 * with the panel's cohort advance, one period at a time, as the director would
 * (DemoCalendar). At each end of stage the students continue to the next one.
 * Students marked as delayed are left out of the last advance and confirmed
 * instead, like the ones who failed (USR-13): same generation, one term behind.
 */
class CohortAdvanceDemoSeeder extends Seeder
{
    /** @var array<int, true> */
    private static array $delayedProfileIds = [];

    public static function markDelayed(int $studentProfileId): void
    {
        self::$delayedProfileIds[$studentProfileId] = true;
    }

    public function run(AdvanceCohortTermService $cohortAdvance): void
    {
        $director = User::query()->where('email', 'director@example.com')->firstOrFail();
        $reference = DemoCalendar::reference();
        $delayed = array_keys(self::$delayedProfileIds);

        while (($anchor = $cohortAdvance->resolveMinAnchorSequence()) !== null && $anchor < $reference->sequence) {
            $destination = AcademicPeriod::query()->where('sequence', $anchor + 1)->firstOrFail();
            $isLast = $destination->is($reference);

            $this->apply($cohortAdvance, $director, $destination, AdvanceCohortTermService::MODE_ADVANCE, $isLast ? $delayed : []);

            if ($isLast && $delayed !== []) {
                $this->apply($cohortAdvance, $director, $destination, AdvanceCohortTermService::MODE_CONFIRM);
            }
        }
    }

    /**
     * Preview, decide "continue" on every end of stage, then apply.
     *
     * @param  list<int>  $excluded
     */
    private function apply(
        AdvanceCohortTermService $cohortAdvance,
        User $director,
        AcademicPeriod $destination,
        string $mode,
        array $excluded = [],
    ): void {
        $input = [
            'destination_academic_period_id' => $destination->id,
            'mode' => $mode,
            'excluded_student_ids' => $excluded,
        ];

        $preview = $cohortAdvance->run($director, $input);
        $input['stage_boundary_decisions'] = collect($preview['rows'])
            ->filter(fn (array $row): bool => $row['needs_decision'])
            ->mapWithKeys(fn (array $row): array => [$row['student_profile_id'] => AdvanceCohortTermService::BOUNDARY_CONTINUE])
            ->all();

        $result = $cohortAdvance->run($director, $input, preview: false);

        if ($result['errors'] !== []) {
            throw new RuntimeException(sprintf(
                'Cohort advance to %s failed: %s',
                $destination->code,
                collect($result['errors'])->pluck('message')->unique()->implode('; '),
            ));
        }
    }
}
