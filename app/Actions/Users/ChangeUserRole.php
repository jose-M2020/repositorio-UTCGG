<?php

namespace App\Actions\Users;

use App\Models\Role;
use App\Models\User;
use App\Services\Users\UserProvisioningService;
use App\Support\UserRoles;
use Illuminate\Support\Facades\DB;

final class ChangeUserRole
{
    public function __construct(
        private UserProvisioningService $provisioning,
        private EnsureCanManageUser $ensureCanManageUser,
    ) {}

    public function handle(User $actor, User $user, string $role): User
    {
        $this->ensureCanManageUser->handle($actor, $user);

        return DB::transaction(function () use ($actor, $user, $role): User {
            $targetType = UserRoles::userTypeForRole($role);

            $careerId = null;
            if (UserRoles::requiresCareer($role)) {
                $careerId = $user->careerIds()->first()
                    ?? (UserRoles::isCareerScoped($actor) ? $actor->managedCareerIds()->first() : null);
            }

            if ($user->user_type !== $targetType) {
                $user = $this->provisioning->changeType($actor, $user, $targetType, [
                    'career_id' => $careerId,
                    'job_title' => Role::labelFor($role),
                    'academic_status' => 'active',
                    'employee_number' => null,
                    'student_number' => null,
                ]);
            }

            $user->syncRoles([$role]);
            $user->update([
                'user_type' => $targetType,
            ]);

            return $user->fresh(['roles']);
        });
    }
}
