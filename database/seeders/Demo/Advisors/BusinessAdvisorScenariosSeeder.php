<?php

namespace Database\Seeders\Demo\Advisors;

use App\Enums\CatalogReviewStatus;
use App\Enums\CatalogSource;
use App\Models\Address;
use App\Models\BusinessAdvisor;
use App\Models\BusinessAdvisorAffiliation;
use App\Models\Company;
use App\Models\User;
use App\Services\BusinessAdvisors\NameNormalizer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Dev-only business advisor catalog: verified companies (full data and
 * address, BA-R28) and one entry still pending review, registered by a
 * student. RepositoriesDemoSeeder attaches them to repositories.
 */
class BusinessAdvisorScenariosSeeder extends Seeder
{
    /** @var list<array{0: string, 1: string, 2: string, 3: string, 4: string, 5: string}> company, sector, first name, last name, second last name, job title */
    private const VERIFIED = [
        ['Soluciones Digitales del Golfo SA de CV', 'Tecnología', 'Juan', 'García', 'Ramos', 'Gerente de TI'],
        ['Energía Verde del Sureste SC', 'Energía', 'Laura', 'Méndez', 'Ruiz', 'Jefa de proyectos'],
        ['Metalúrgica Industrial de Tabasco SA', 'Manufactura', 'Ricardo', 'Hernández', 'Cruz', 'Supervisor de planta'],
        ['Sabores de la Costa SA de CV', 'Alimentos', 'Mónica', 'Torres', 'Vidal', 'Chef ejecutiva'],
        ['Transportes Integrales del Usumacinta SA', 'Logística', 'Arturo', 'Pérez', 'Gómez', 'Coordinador de operaciones'],
        ['Turismo Selva y Río SC', 'Turismo', 'Fernanda', 'Castillo', 'Ortiz', 'Gerente de servicios'],
        ['Mantenimiento Industrial Petrolero SA de CV', 'Mantenimiento', 'Héctor', 'Jiménez', 'Luna', 'Jefe de mantenimiento'],
        ['Agroprocesos Tropicales SA', 'Agroindustria', 'Gabriela', 'Morales', 'Santos', 'Responsable de calidad'],
    ];

    /** @var array{0: string, 1: string, 2: string, 3: string, 4: string, 5: string} */
    private const PENDING = ['Servicios Logísticos Pendiente SC', 'Logística', 'Pedro', 'López', 'Salas', 'Supervisor'];

    public function run(): void
    {
        $director = User::query()->where('email', 'director@example.com')->value('id');
        $academicUser = User::query()->where('email', 'alumno@example.com')->value('id');

        foreach (self::VERIFIED as $entry) {
            $this->upsertEntry($entry, CatalogReviewStatus::Verified, $director, $director);
        }

        $this->upsertEntry(self::PENDING, CatalogReviewStatus::PendingReview, $academicUser);
    }

    /**
     * @param  array{0: string, 1: string, 2: string, 3: string, 4: string, 5: string}  $entry
     */
    private function upsertEntry(
        array $entry,
        CatalogReviewStatus $status,
        ?int $createdBy,
        ?int $verifiedBy = null,
    ): void {
        [$companyName, $sector, $firstName, $lastName, $secondLastName, $jobTitle] = $entry;
        $domain = Str::slug(Str::before($companyName, ' S')).'.example';
        $verified = $status === CatalogReviewStatus::Verified;
        $review = [
            'status' => $status,
            'source' => CatalogSource::User,
            'created_by' => $createdBy,
            'verified_by' => $verifiedBy,
            'verified_at' => $verified ? now() : null,
        ];

        $company = Company::query()->updateOrCreate(
            ['name' => $companyName],
            [
                'name_normalized' => NameNormalizer::normalizeCompanyName($companyName),
                'sector' => $sector,
                'phone' => '993'.str_pad((string) (crc32($companyName) % 10_000_000), 7, '0', STR_PAD_LEFT),
                'email' => "contacto@{$domain}",
                ...$review,
            ],
        );

        if ($company->address_id === null) {
            $company->update(['address_id' => Address::factory()->create()->id]);
        }

        $advisor = BusinessAdvisor::query()->updateOrCreate(
            ['name_normalized' => NameNormalizer::normalizePersonName($firstName, $lastName, $secondLastName)],
            [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'second_last_name' => $secondLastName,
                ...$review,
            ],
        );

        BusinessAdvisorAffiliation::query()->updateOrCreate(
            [
                'business_advisor_id' => $advisor->id,
                'company_id' => $company->id,
            ],
            [
                'job_title' => $jobTitle,
                'email' => Str::slug("{$firstName}.{$lastName}", '.')."@{$domain}",
                'phone' => '993'.str_pad((string) (crc32($firstName.$lastName) % 10_000_000), 7, '0', STR_PAD_LEFT),
                'starts_at' => now()->toDateString(),
                'ends_at' => null,
                ...$review,
            ],
        );
    }
}
