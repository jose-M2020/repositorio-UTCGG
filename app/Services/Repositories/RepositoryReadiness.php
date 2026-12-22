<?php

namespace App\Services\Repositories;

use App\Enums\BusinessAdvisorAcceptanceStatus;
use App\Models\Repository;

class RepositoryReadiness
{
    /**
     * @return list<array{key: string, label: string, required: bool, done: bool, action: string|null}>
     */
    public function forRepository(Repository $repository): array
    {
        $requiresAcademic = (bool) $repository->projectType?->requires_academic_advisor;
        $requiresBusiness = (bool) $repository->projectType?->requires_business_advisor;
        $hasPeriod = $repository->project_period_id !== null;
        $hasPrimary = $repository->activeAdvisor !== null;
        $businessAdvisor = $repository->activeBusinessAdvisor;
        $hasBusinessAdvisor = $businessAdvisor !== null;
        $hasCover = $repository->imagePaths() !== [];
        $filesCount = (int) ($repository->files_count ?? ($repository->relationLoaded('files') ? $repository->files->count() : 0));

        return [
            [
                'key' => 'period',
                'label' => 'Periodo de proyecto asignado',
                'required' => $requiresAcademic,
                'done' => $hasPeriod,
                'action' => null,
            ],
            [
                'key' => 'academic_advisor',
                'label' => 'Asesor académico',
                'required' => $requiresAcademic,
                'done' => $hasPrimary,
                'action' => $hasPrimary ? null : 'assign_advisor',
            ],
            [
                'key' => 'business_advisor',
                'label' => 'Asesor empresarial',
                'required' => $requiresBusiness,
                'done' => $hasBusinessAdvisor,
                'action' => $hasBusinessAdvisor ? null : 'attach_business_advisor',
            ],
            [
                'key' => 'ba_confirmed',
                'label' => 'Asesor empresarial confirmado',
                'required' => $hasBusinessAdvisor,
                'done' => $businessAdvisor?->acceptance_status === BusinessAdvisorAcceptanceStatus::Confirmed,
                'action' => null,
            ],
            [
                'key' => 'images',
                'label' => 'Al menos una imagen de portada',
                'required' => true,
                'done' => $hasCover,
                'action' => $hasCover ? null : 'upload_image',
            ],
            [
                'key' => 'documents',
                'label' => 'Al menos un documento',
                'required' => false,
                'done' => $filesCount > 0,
                'action' => $filesCount > 0 ? null : 'upload_file',
            ],
        ];
    }
}
