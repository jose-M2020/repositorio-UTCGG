<?php

namespace Database\Seeders\Demo\Advisors;

use App\Enums\CatalogReviewStatus;
use App\Enums\CatalogSource;
use App\Models\BusinessAdvisor;
use App\Models\BusinessAdvisorAffiliation;
use App\Models\Company;
use App\Models\Repository;
use App\Models\RepositoryBusinessAdvisor;
use App\Models\User;
use App\Services\BusinessAdvisors\NameNormalizer;
use Illuminate\Database\Seeder;

/**
 * Dev-only business advisor catalog scenarios (verified + pending_review by student).
 */
class BusinessAdvisorScenariosSeeder extends Seeder
{
    public function run(): void
    {
        $student = User::query()->where('email', 'alumno@example.com')->first();
        $director = User::query()->where('email', 'director@example.com')->first();

        $verifiedCompanyName = 'Demo Empresa Verificada SA';
        $pendingCompanyName = 'Demo Empresa Pendiente SC';

        $verifiedCompany = Company::query()->updateOrCreate(
            ['name' => $verifiedCompanyName],
            [
                'name_normalized' => NameNormalizer::normalizeCompanyName($verifiedCompanyName),
                'rfc' => 'DEV010101AAA',
                'status' => CatalogReviewStatus::Verified,
                'source' => CatalogSource::User,
                'created_by' => $director?->id,
                'verified_by' => $director?->id,
                'verified_at' => now(),
            ],
        );

        $pendingCompany = Company::query()->updateOrCreate(
            ['name' => $pendingCompanyName],
            [
                'name_normalized' => NameNormalizer::normalizeCompanyName($pendingCompanyName),
                'rfc' => 'DEP020202BBB',
                'status' => CatalogReviewStatus::PendingReview,
                'source' => CatalogSource::User,
                'created_by' => $student?->id,
            ],
        );

        $verifiedAdvisor = $this->upsertAdvisor(
            'Juan',
            'Verificado',
            'García',
            CatalogReviewStatus::Verified,
            CatalogSource::User,
            $director?->id,
            verifiedBy: $director?->id,
        );

        $pendingAdvisor = $this->upsertAdvisor(
            'Pedro',
            'Pendiente',
            'López',
            CatalogReviewStatus::PendingReview,
            CatalogSource::User,
            $student?->id,
        );

        BusinessAdvisorAffiliation::query()->updateOrCreate(
            [
                'business_advisor_id' => $verifiedAdvisor->id,
                'company_id' => $verifiedCompany->id,
            ],
            [
                'job_title' => 'Gerente de TI',
                'email' => 'juan.verificado@demo-empresa.example',
                'phone' => '3311111111',
                'starts_at' => now()->toDateString(),
                'ends_at' => null,
                'status' => CatalogReviewStatus::Verified,
                'source' => CatalogSource::User,
                'created_by' => $director?->id,
                'verified_by' => $director?->id,
                'verified_at' => now(),
            ],
        );

        $pendingAffiliation = BusinessAdvisorAffiliation::query()->updateOrCreate(
            [
                'business_advisor_id' => $pendingAdvisor->id,
                'company_id' => $pendingCompany->id,
            ],
            [
                'job_title' => 'Supervisor',
                'email' => 'pedro.pendiente@demo-pendiente.example',
                'phone' => '3322222222',
                'starts_at' => now()->toDateString(),
                'ends_at' => null,
                'status' => CatalogReviewStatus::PendingReview,
                'source' => CatalogSource::User,
                'created_by' => $student?->id,
            ],
        );

        $repo = Repository::query()->where('slug', 'demo-estadia-tic-ba-pendiente')->first()
            ?? Repository::query()->orderByDesc('id')->first();

        if ($repo === null) {
            return;
        }

        RepositoryBusinessAdvisor::query()->updateOrCreate(
            [
                'repository_id' => $repo->id,
                'business_advisor_id' => $pendingAdvisor->id,
            ],
            [
                'business_advisor_affiliation_id' => $pendingAffiliation->id,
                'company_id' => $pendingCompany->id,
                'is_primary' => true,
                'assigned_at' => now(),
                'snapshot' => [
                    'first_name' => $pendingAdvisor->first_name,
                    'last_name' => $pendingAdvisor->last_name,
                    'second_last_name' => $pendingAdvisor->second_last_name,
                    'company_name' => $pendingCompany->name,
                    'email' => $pendingAffiliation->email,
                    'phone' => $pendingAffiliation->phone,
                    'job_title' => $pendingAffiliation->job_title,
                ],
            ],
        );
    }

    private function upsertAdvisor(
        string $firstName,
        string $lastName,
        string $secondLastName,
        CatalogReviewStatus $status,
        CatalogSource $source,
        ?int $createdBy,
        ?int $verifiedBy = null,
    ): BusinessAdvisor {
        $normalized = NameNormalizer::normalizePersonName($firstName, $lastName, $secondLastName);

        return BusinessAdvisor::query()->updateOrCreate(
            ['name_normalized' => $normalized],
            [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'second_last_name' => $secondLastName,
                'status' => $status,
                'source' => $source,
                'created_by' => $createdBy,
                'verified_by' => $verifiedBy,
                'verified_at' => $status === CatalogReviewStatus::Verified ? now() : null,
            ],
        );
    }
}
