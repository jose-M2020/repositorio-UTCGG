<?php

namespace Tests\Feature\AcademicPeriods;

use App\Enums\AcademicPeriodStatus;
use App\Models\AcademicPeriod;
use App\Models\User;
use App\Services\Academic\AcademicPeriodService;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicPeriodManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PermissionsSeeder::class);
    }

    public function test_guest_is_redirected_from_academic_periods_index(): void
    {
        $this->get(route('academic_periods.index'))
            ->assertRedirect(route('login'));
    }

    public function test_user_without_permission_cannot_view_academic_periods_index(): void
    {
        $user = User::factory()->create();
        $user->assignRole('student');

        $this->actingAs($user)
            ->get(route('academic_periods.index'))
            ->assertForbidden();
    }

    public function test_index_includes_existing_codes(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        AcademicPeriod::factory()->forSlot(2026, 1, 1)->create();
        AcademicPeriod::factory()->forSlot(2026, 2, 2)->create();

        $this->actingAs($director)
            ->get(route('academic_periods.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('existingCodes', 2)
                ->where('existingCodes.0', '2026-1')
                ->where('existingCodes.1', '2026-2'));
    }

    public function test_director_can_create_academic_period_with_sequential_sequence(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        AcademicPeriod::factory()->forSlot(2025, 1, 1)->create();

        $response = $this->actingAs($director)->post(route('academic_periods.store'), [
            'code' => '2025-2',
            'name' => 'Mayo–Agosto 2025',
            'starts_at' => '2025-05-01',
            'ends_at' => '2025-08-31',
        ]);

        $response->assertRedirect(route('academic_periods.index'));
        $this->assertDatabaseHas('academic_periods', [
            'code' => '2025-2',
            'sequence' => 2,
            'status' => AcademicPeriodStatus::Planned->value,
        ]);
    }

    public function test_dates_outside_cuatrimestre_slot_are_rejected(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $this->actingAs($director)->post(route('academic_periods.store'), [
            'code' => '2026-1',
            'name' => 'Fuera de slot',
            'starts_at' => '2026-01-03',
            'ends_at' => '2026-05-15',
        ])->assertSessionHasErrors('starts_at');
    }

    public function test_overlapping_date_ranges_are_rejected(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        // Legacy row that already spills past its slot (bypass service).
        AcademicPeriod::query()->create([
            'code' => '2026-1',
            'name' => 'Enero–Abril 2026',
            'sequence' => 1,
            'starts_at' => '2026-01-01',
            'ends_at' => '2026-06-30',
            'status' => AcademicPeriodStatus::Planned,
        ]);

        $this->actingAs($director)->post(route('academic_periods.store'), [
            'code' => '2026-2',
            'name' => 'Overlap',
            'starts_at' => '2026-05-01',
            'ends_at' => '2026-08-31',
        ])->assertSessionHasErrors('starts_at');
    }

    public function test_director_can_create_period_with_dates_inside_slot(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $this->actingAs($director)->post(route('academic_periods.store'), [
            'code' => '2026-1',
            'name' => 'Enero–Abril 2026',
            'starts_at' => '2026-01-03',
            'ends_at' => '2026-02-26',
        ])->assertRedirect(route('academic_periods.index'));

        $period = AcademicPeriod::query()->where('code', '2026-1')->first();
        $this->assertNotNull($period);
        $this->assertSame('2026-01-03', $period->starts_at->toDateString());
        $this->assertSame('2026-02-26', $period->ends_at->toDateString());
    }

    public function test_mark_current_closes_previous_current_period(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $previous = AcademicPeriod::factory()->forSlot(2026, 1, 1)->current()->create();
        $next = AcademicPeriod::factory()->forSlot(2026, 2, 2)->create();

        $this->actingAs($director)
            ->post(route('academic_periods.mark-current', $next))
            ->assertRedirect(route('academic_periods.index'));

        $this->assertSame(AcademicPeriodStatus::Closed, $previous->fresh()?->status);
        $this->assertSame(AcademicPeriodStatus::Current, $next->fresh()?->status);
    }

    public function test_director_can_generate_consecutive_periods(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        $this->actingAs($director)->post(route('academic_periods.generate'), [
            'from' => '2024-3',
            'to' => '2025-1',
        ])->assertRedirect(route('academic_periods.index'));

        $this->assertSame(
            ['2024-3', '2025-1'],
            AcademicPeriod::query()->ordered()->pluck('code')->all(),
        );
    }

    public function test_generate_periods_artisan_command(): void
    {
        $this->artisan('academic:generate-periods', [
            '--from' => '2030-1',
            '--to' => '2030-2',
        ])->assertSuccessful();

        $this->assertSame(2, AcademicPeriod::query()->count());
    }

    public function test_duplicate_code_is_rejected(): void
    {
        $director = User::factory()->create();
        $director->assignRole('director');

        AcademicPeriod::factory()->forSlot(2027, 1, 1)->create();

        $this->actingAs($director)->post(route('academic_periods.store'), [
            'code' => '2027-1',
            'name' => 'Duplicate',
            'starts_at' => '2027-01-01',
            'ends_at' => '2027-04-30',
        ])->assertSessionHasErrors([
            'code' => 'Este cuatrimestre ya está registrado.',
        ]);
    }

    public function test_sequence_is_assigned_as_max_plus_one(): void
    {
        $service = app(AcademicPeriodService::class);

        $first = $service->create([
            'code' => '2028-1',
            'name' => AcademicPeriod::defaultName(2028, 1),
            'starts_at' => '2028-01-01',
            'ends_at' => '2028-04-30',
        ]);

        $second = $service->create([
            'code' => '2028-2',
            'name' => AcademicPeriod::defaultName(2028, 2),
            'starts_at' => '2028-05-01',
            'ends_at' => '2028-08-31',
        ]);

        $this->assertSame(1, $first->sequence);
        $this->assertSame(2, $second->sequence);
    }
}
