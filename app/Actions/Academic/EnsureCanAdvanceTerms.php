<?php

namespace App\Actions\Academic;

use App\Models\User;
use App\Support\Permissions;
use App\Support\UserRoles;

final class EnsureCanAdvanceTerms
{
    /**
     * @param  list<int>|null  $requestedCareerIds
     * @return list<int>|null null means unrestricted (any career)
     */
    public function resolveCareerScope(?User $actor, ?array $requestedCareerIds = null): ?array
    {
        if ($actor === null) {
            abort(403);
        }

        if ($actor->can(Permissions::TERMS_ADVANCE_ANY)) {
            return $requestedCareerIds === [] ? null : $requestedCareerIds;
        }

        abort_unless($actor->can(Permissions::TERMS_ADVANCE), 403);

        $managed = $actor->managedCareerIds()->all();

        if ($managed === []) {
            abort(403);
        }

        if ($requestedCareerIds === null || $requestedCareerIds === []) {
            return $managed;
        }

        $allowed = array_values(array_intersect($requestedCareerIds, $managed));

        abort_if($allowed === [], 403);

        return $allowed;
    }

    public function assertCanImport(?User $actor): void
    {
        if ($actor === null) {
            abort(403);
        }

        abort_unless($actor->can(Permissions::TERMS_IMPORT), 403);
    }

    public function assertCanViewCalendar(?User $actor): void
    {
        if ($actor === null) {
            abort(403);
        }

        abort_unless($actor->can(Permissions::ACADEMIC_CALENDAR_VIEW), 403);
    }
}