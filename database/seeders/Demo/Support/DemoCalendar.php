<?php

namespace Database\Seeders\Demo\Support;

use App\Models\AcademicPeriod;
use RuntimeException;

/**
 * Where the demo "stands" in the calendar, defined once.
 *
 * Students enter only in September (period n = 3), so every generation sits on
 * terms 1, 4, 7, 10 in Sep–Dec, 2, 5, 8, 11 in Jan–Apr and 3, 6, 9, 12 in
 * May–Aug. Integradora (3, 9) and Estadía (6, 12) therefore run in May–Aug,
 * and the demo stands in that period: the reference period, marked as the
 * current one. Change it with DEMO_REFERENCE_PERIOD (a May–Aug code keeps every
 * slot term filled). To reach the next period, run the cohort advance in the panel.
 *
 * The daily `project-periods:sync-status` closes the demo's project periods
 * once their dates have passed, so don't run `schedule:work` against this data.
 */
final class DemoCalendar
{
    public const DEFAULT_REFERENCE = '2026-2';

    public static function referenceCode(): string
    {
        return (string) env('DEMO_REFERENCE_PERIOD', self::DEFAULT_REFERENCE);
    }

    /** May–Aug of the previous year: where the closed (historic) projects live. */
    public static function historicCode(): string
    {
        return self::shift(self::referenceCode(), -3);
    }

    /** First period the demo needs: entry of the generation on the last plan term. */
    public static function firstCode(int $lastTerm): string
    {
        return self::shift(self::referenceCode(), -($lastTerm - 1));
    }

    public static function reference(): AcademicPeriod
    {
        return self::period(self::referenceCode());
    }

    public static function historic(): AcademicPeriod
    {
        return self::period(self::historicCode());
    }

    /**
     * September entry of the generation that is on $term in the reference period.
     */
    public static function entryFor(int $term): AcademicPeriod
    {
        $code = self::shift(self::referenceCode(), -($term - 1));
        [, $n] = AcademicPeriod::parseCode($code);
        $entryN = (int) config('academic.default_entry_period_n', 3);

        if ($n !== $entryN) {
            throw new RuntimeException(sprintf(
                'With entry in period %d, no generation is on term %d in %s; use another term or reference period.',
                $entryN,
                $term,
                self::referenceCode(),
            ));
        }

        return self::period($code);
    }

    /** Next September entry after the reference period: the generation admitted but not started yet. */
    public static function nextEntry(): AcademicPeriod
    {
        $entryN = (int) config('academic.default_entry_period_n', 3);
        $code = self::referenceCode();

        do {
            $code = self::shift($code, 1);
        } while (AcademicPeriod::parseCode($code)[1] !== $entryN);

        return self::period($code);
    }

    /** Period in which a student who entered in $entry reaches $term without delays. */
    public static function periodOfTerm(AcademicPeriod $entry, int $term): AcademicPeriod
    {
        return self::period(self::shift($entry->code, $term - 1));
    }

    /** Moves a period code by $periods slots (3 per year). */
    public static function shift(string $code, int $periods): string
    {
        [$year, $n] = AcademicPeriod::parseCode($code) ?? throw new RuntimeException("Invalid period code {$code}.");
        $index = $year * 3 + ($n - 1) + $periods;

        return AcademicPeriod::makeCode(intdiv($index, 3), $index % 3 + 1);
    }

    private static function period(string $code): AcademicPeriod
    {
        return AcademicPeriod::query()->where('code', $code)->first()
            ?? throw new RuntimeException("Academic period {$code} doesn't exist; run AcademicPeriodsSeeder first.");
    }
}
