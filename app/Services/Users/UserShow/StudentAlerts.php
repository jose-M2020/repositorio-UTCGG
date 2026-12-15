<?php

namespace App\Services\Users\UserShow;

use App\Enums\ParticipantStatus;
use App\Enums\UserAccountStatus;
use App\Models\ProjectPeriodParticipant;
use App\Models\User;

class StudentAlerts
{
    /**
     * @return list<array{code: string, severity: string, message: string, href: string|null}>
     */
    public function forUser(User $user): array
    {
        $alerts = [];

        if ($user->status === UserAccountStatus::PendingActivation) {
            $alerts[] = [
                'code' => 'pending_activation',
                'severity' => 'warning',
                'message' => 'La cuenta aún no ha sido activada.',
                'href' => '?tab='.UserShowPresenter::TAB_ACCOUNT,
            ];
        }

        if ($user->must_change_password) {
            $alerts[] = [
                'code' => 'must_change_password',
                'severity' => 'warning',
                'message' => 'Debe cambiar la contraseña en el próximo acceso.',
                'href' => '?tab='.UserShowPresenter::TAB_ACCOUNT,
            ];
        }

        $outsidePlan = ProjectPeriodParticipant::query()
            ->where('user_id', $user->id)
            ->where('status', ParticipantStatus::Enrolled)
            ->whereNotNull('override_reason')
            ->where('override_reason', '!=', '')
            ->exists();

        if ($outsidePlan) {
            $alerts[] = [
                'code' => 'outside_plan',
                'severity' => 'warning',
                'message' => 'Tiene una inscripción activa fuera del plan de estudios.',
                'href' => '?tab='.UserShowPresenter::TAB_PROJECTS,
            ];
        }

        return $alerts;
    }
}
