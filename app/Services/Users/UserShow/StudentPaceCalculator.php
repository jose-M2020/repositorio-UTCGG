<?php

namespace App\Services\Users\UserShow;

use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;

class StudentPaceCalculator
{
    /**
     * @return array{status: string, lag_terms: int|null, expected_term: int|null, label: string}|null
     */
    public function calculate(StudentProfile $profile): ?array
    {
        if ($profile->academic_status !== AcademicStatus::Active) {
            return null;
        }

        $profile->loadMissing([
            'entryAcademicPeriod:id,sequence',
            'termAcademicPeriod:id,sequence',
        ]);

        $entry = $profile->entryAcademicPeriod;
        $currentTerm = $profile->current_term;
        $currentPeriod = AcademicPeriod::query()->current()->first(['id', 'sequence']);

        if ($entry === null || $currentTerm === null || $currentPeriod === null) {
            return null;
        }

        $expected = ($currentPeriod->sequence - $entry->sequence) + 1;
        if ($expected < 1) {
            $expected = 1;
        }

        $lag = $expected - $currentTerm;

        if ($lag <= 0) {
            return [
                'status' => 'on_track',
                'lag_terms' => 0,
                'expected_term' => $expected,
                'label' => 'En tiempo',
            ];
        }

        return [
            'status' => 'behind',
            'lag_terms' => $lag,
            'expected_term' => $expected,
            'label' => $lag === 1
                ? '1 cuatrimestre de rezago'
                : "{$lag} cuatrimestres de rezago",
        ];
    }
}
