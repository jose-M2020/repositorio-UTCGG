<?php

namespace Database\Seeders\Demo\Support;

/**
 * Career codes allowed in demo profiles (must exist in Institution\CareerSeeder).
 */
enum DemoCareerCode: string
{
    case Tic = 'TIC';
    case Gastronomy = 'G';
    case MetalMechanics = 'MM';
    case RenewableEnergy = 'ER';
    case FoodProcesses = 'PA';
    case InternationalLogistics = 'LI';
    case IndustrialMaintenance = 'MI';
    case HumanCapital = 'GCH';
    case Tourism = 'GDT';
}
