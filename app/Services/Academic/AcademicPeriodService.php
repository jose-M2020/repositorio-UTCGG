<?php

namespace App\Services\Academic;

use App\Enums\AcademicPeriodStatus;
use App\Models\AcademicPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcademicPeriodService
{
    /**
     * @param  array{code: string, name: string, starts_at: string, ends_at: string}  $data
     */
    public function create(array $data): AcademicPeriod
    {
        $this->assertValidCode($data['code']);
        $this->assertDateRange($data['starts_at'], $data['ends_at']);
        $this->assertDatesWithinCodeSlot($data['code'], $data['starts_at'], $data['ends_at']);
        $this->assertNoOverlap($data['starts_at'], $data['ends_at']);

        return DB::transaction(function () use ($data): AcademicPeriod {
            $sequence = (int) AcademicPeriod::query()->lockForUpdate()->max('sequence') + 1;

            return AcademicPeriod::query()->create([
                'code' => $data['code'],
                'name' => $data['name'],
                'sequence' => $sequence,
                'starts_at' => $data['starts_at'],
                'ends_at' => $data['ends_at'],
                'status' => AcademicPeriodStatus::Planned,
            ]);
        });
    }

    /**
     * @param  array{name?: string, starts_at?: string, ends_at?: string}  $data
     */
    public function update(AcademicPeriod $period, array $data): AcademicPeriod
    {
        $startsAt = $data['starts_at'] ?? $period->starts_at->toDateString();
        $endsAt = $data['ends_at'] ?? $period->ends_at->toDateString();

        $this->assertDateRange($startsAt, $endsAt);
        $this->assertDatesWithinCodeSlot($period->code, $startsAt, $endsAt);
        $this->assertNoOverlap($startsAt, $endsAt, $period->id);

        $period->fill([
            'name' => $data['name'] ?? $period->name,
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
        ]);
        $period->save();

        return $period->refresh();
    }

    public function markCurrent(AcademicPeriod $period): AcademicPeriod
    {
        return DB::transaction(function () use ($period): AcademicPeriod {
            AcademicPeriod::query()
                ->where('status', AcademicPeriodStatus::Current)
                ->whereKeyNot($period->id)
                ->update(['status' => AcademicPeriodStatus::Closed->value]);

            $period->update(['status' => AcademicPeriodStatus::Current]);

            return $period->refresh();
        });
    }

    /**
     * Generate consecutive periods from `--from` code through `--to` code (inclusive).
     *
     * @return list<AcademicPeriod>
     */
    public function generate(string $fromCode, string $toCode): array
    {
        $from = AcademicPeriod::parseCode($fromCode);
        $to = AcademicPeriod::parseCode($toCode);

        if ($from === null || $to === null) {
            throw ValidationException::withMessages([
                'from' => 'El código debe tener el formato AAAA-N (N = 1, 2 o 3).',
            ]);
        }

        if (AcademicPeriod::compareCodes($fromCode, $toCode) > 0) {
            throw ValidationException::withMessages([
                'to' => 'El periodo final debe ser igual o posterior al inicial.',
            ]);
        }

        $created = [];
        [$year, $n] = $from;

        while (true) {
            $code = AcademicPeriod::makeCode($year, $n);

            if (! AcademicPeriod::query()->where('code', $code)->exists()) {
                $dates = AcademicPeriod::defaultDateRange($year, $n);
                $created[] = $this->create([
                    'code' => $code,
                    'name' => AcademicPeriod::defaultName($year, $n),
                    'starts_at' => $dates['starts_at'],
                    'ends_at' => $dates['ends_at'],
                ]);
            }

            if ($code === $toCode) {
                break;
            }

            [$year, $n] = AcademicPeriod::nextSlot($year, $n);
        }

        return $created;
    }

    private function assertValidCode(string $code): void
    {
        if (AcademicPeriod::parseCode($code) === null) {
            throw ValidationException::withMessages([
                'code' => 'El código debe tener el formato AAAA-N (N = 1 Ene–Abr, 2 May–Ago, 3 Sep–Dic).',
            ]);
        }
    }

    private function assertDateRange(string $startsAt, string $endsAt): void
    {
        if ($endsAt <= $startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => 'La fecha de fin debe ser posterior a la de inicio.',
            ]);
        }
    }

    private function assertDatesWithinCodeSlot(string $code, string $startsAt, string $endsAt): void
    {
        $parsed = AcademicPeriod::parseCode($code);
        if ($parsed === null) {
            return;
        }

        [$year, $n] = $parsed;
        $bounds = AcademicPeriod::slotDateBounds($year, $n);

        if (
            $startsAt < $bounds['min']
            || $startsAt > $bounds['max']
            || $endsAt < $bounds['min']
            || $endsAt > $bounds['max']
        ) {
            throw ValidationException::withMessages([
                'starts_at' => sprintf(
                    'Las fechas deben estar dentro del cuatrimestre %s (%s a %s).',
                    $code,
                    $bounds['min'],
                    $bounds['max'],
                ),
            ]);
        }
    }

    private function assertNoOverlap(string $startsAt, string $endsAt, ?int $ignoreId = null): void
    {
        $query = AcademicPeriod::query()
            ->where('starts_at', '<=', $endsAt)
            ->where('ends_at', '>=', $startsAt);

        if ($ignoreId !== null) {
            $query->whereKeyNot($ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'starts_at' => 'Las fechas se traslapan con otro periodo escolar.',
            ]);
        }
    }
}
