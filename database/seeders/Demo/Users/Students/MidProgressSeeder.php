<?php

namespace Database\Seeders\Demo\Users\Students;

use Database\Seeders\Concerns\CreatesRegisteredStudents;
use Database\Seeders\Demo\Support\DemoProjectSlot;
use Illuminate\Database\Seeder;

/**
 * Active students mid-plan with anchor. With include_default_account, the
 * fixed alumno@example.com (TIC) is one of them, on the Integradora TSU term.
 */
class MidProgressSeeder extends Seeder
{
    use CreatesRegisteredStudents;

    protected const SLUG = 'mid';
    protected const SCENARIO_OFFSET = 200;
    protected const DEFAULT_ENTRY = '2025-1';

    /** @var list<int> */
    protected const DEFAULT_TERMS = [3, 4];
    protected const INCLUDES_DEFAULT_ACCOUNT = true;

    /**
     * @param  array<string, mixed>  $scenario
     */
    public function run(array $scenario = []): void
    {
        $entryCode = is_string($scenario['entry_period'] ?? null) ? $scenario['entry_period'] : static::DEFAULT_ENTRY;
        $entry = $this->periodByCode($entryCode)
            ?? $this->periodByCode('2024-3')
            ?? $this->currentOrLatestPeriod();

        if ($entry === null) {
            $this->command?->warn(static::class.' skipped: no academic periods.');

            return;
        }

        $careerCodes = is_array($scenario['careers'] ?? null) && $scenario['careers'] !== []
            ? array_values($scenario['careers'])
            : ['TIC'];
        $count = max(0, (int) ($scenario['student_count'] ?? 3));
        $terms = is_array($scenario['terms'] ?? null) && $scenario['terms'] !== []
            ? array_values(array_map('intval', $scenario['terms']))
            : static::DEFAULT_TERMS;
        $includeDefaultAccount = (bool) ($scenario['include_default_account'] ?? static::INCLUDES_DEFAULT_ACCOUNT);

        foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
            $created = 0;

            if ($includeDefaultAccount && $careerCode === 'TIC' && $count > 0) {
                $this->createFixedRegisteredStudent(
                    'alumno@example.com',
                    'Alumno',
                    'Alumno',
                    $entry,
                    $careerId,
                    currentTerm: (int) DemoProjectSlot::IntegrativeTsu->term(),
                    studentNumber: '2025001',
                );
                $created++;
            }

            for ($i = 1; $created < $count; $i++, $created++) {
                $this->createDemoRegisteredStudent(
                    static::SLUG,
                    $careerCode,
                    $careerId,
                    $entry,
                    $i,
                    currentTerm: max(1, $terms[($i - 1) % count($terms)]),
                    scenarioOffset: static::SCENARIO_OFFSET,
                );
            }
        }
    }
}
