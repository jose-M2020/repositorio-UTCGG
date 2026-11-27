<?php

namespace App\Actions\Users;

use App\Models\User;
use App\Support\Permissions;

final class EnsureCanManageStudentLifecycle
{
    public function __construct(
        private EnsureCanManageUser $ensureCanManageUser,
    ) {}

    public function handle(?User $actor, User $studentUser): void
    {
        if ($actor === null) {
            abort(403);
        }

        if ($actor->can(Permissions::STUDENTS_LIFECYCLE_ANY)) {
            return;
        }

        abort_unless($actor->can(Permissions::STUDENTS_LIFECYCLE), 403);

        $this->ensureCanManageUser->handle($actor, $studentUser);
    }
}