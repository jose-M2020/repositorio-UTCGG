<?php

namespace Database\Seeders\Demo\Users\Students;

/**
 * Active students in the Ingeniería stage: the generations on terms 9 and 12
 * in the reference period, the ones enrolled in Integradora and Estadía de Ingeniería.
 */
class EngineeringSeeder extends MidProgressSeeder
{
    protected const SLUG = 'engineering';

    protected const SCENARIO_OFFSET = 300;

    /** @var list<int> */
    protected const DEFAULT_TERMS = [9, 12];

    protected const INCLUDES_DEFAULT_ACCOUNT = false;
}
