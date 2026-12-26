<?php

namespace Database\Seeders\Demo\Users\Students;

/**
 * Active students in the Ingeniería stage (terms 9 and 12 by default), the
 * ones enrolled in Integradora and Estadía de Ingeniería.
 */
class EngineeringSeeder extends MidProgressSeeder
{
    protected const SLUG = 'engineering';

    protected const SCENARIO_OFFSET = 300;

    protected const DEFAULT_ENTRY = '2022-3';

    /** @var list<int> */
    protected const DEFAULT_TERMS = [9, 12];

    protected const INCLUDES_DEFAULT_ACCOUNT = false;
}
