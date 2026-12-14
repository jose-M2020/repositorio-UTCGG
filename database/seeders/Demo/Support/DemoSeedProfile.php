<?php

namespace Database\Seeders\Demo\Support;

/**
 * Named demo volume presets selectable via DEMO_SEED_PROFILE.
 */
enum DemoSeedProfile: string
{
    case Small = 'small';
    case Medium = 'medium';
    case Large = 'large';
}
