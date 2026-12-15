<?php

namespace Tests\Unit\Services\Users\UserShow;

use App\Enums\AcademicPeriodStatus;
use App\Enums\AcademicStatus;
use App\Models\AcademicPeriod;
use App\Models\StudentProfile;
use App\Services\Users\UserShow\StudentPaceCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentPaceCalculatorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedDomainLookups();
    }

    public function test_returns_null_when_not_active(): void
    {
        $profile = new StudentProfile([
            'academic_status' => AcademicStatus::TemporaryLeave,
            'current_term' => 3,
        ]);

        $this->assertNull((new StudentPaceCalculator)->calculate($profile));
    }

    public function test_on_track_when_current_term_matches_expected(): void
    {
        $entry = AcademicPeriod::factory()->create([
            'sequence' => 10,
            'status' => AcademicPeriodStatus::Closed,
        ]);

        AcademicPeriod::factory()->create([
            'sequence' => 11,
            'status' => AcademicPeriodStatus::Closed,
        ]);

        $current = AcademicPeriod::factory()->create([
            'sequence' => 12,
            'status' => AcademicPeriodStatus::Current,
        ]);

        $profile = StudentProfile::factory()->create([
            'academic_status' => AcademicStatus::Active,
            'current_term' => 3,
            'entry_academic_period_id' => $entry->id,
            'term_academic_period_id' => $current->id,
        ]);

        $pace = (new StudentPaceCalculator)->calculate($profile);

        $this->assertNotNull($pace);
        $this->assertSame('on_track', $pace['status']);
        $this->assertSame(0, $pace['lag_terms']);
    }

    public function test_reports_lag_when_behind_expected_term(): void
    {
        $entry = AcademicPeriod::factory()->create([
            'sequence' => 10,
            'status' => AcademicPeriodStatus::Closed,
        ]);

        AcademicPeriod::factory()->create([
            'sequence' => 12,
            'status' => AcademicPeriodStatus::Current,
        ]);

        $profile = StudentProfile::factory()->create([
            'academic_status' => AcademicStatus::Active,
            'current_term' => 2,
            'entry_academic_period_id' => $entry->id,
        ]);

        $pace = (new StudentPaceCalculator)->calculate($profile);

        $this->assertNotNull($pace);
        $this->assertSame('behind', $pace['status']);
        $this->assertSame(1, $pace['lag_terms']);
    }
}
