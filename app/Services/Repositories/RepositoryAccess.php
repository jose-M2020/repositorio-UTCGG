<?php

namespace App\Services\Repositories;

use App\Enums\RepositoryScope;
use App\Models\Repository;
use App\Models\User;
use App\Services\BusinessAdvisors\CatalogAuthorization;
use App\Support\Permissions;
use Illuminate\Database\Eloquent\Builder;

/**
 * Who can consult a project without being a member. Changing it still
 * requires membership (AuthorizeMember).
 */
class RepositoryAccess
{
    public function __construct(
        private readonly CatalogAuthorization $catalog,
    ) {}

    /** Members and admins: the only ones that can change the project. */
    public function canManage(User $user, Repository $repository): bool
    {
        return $this->catalog->isRepositoryMember($user, $repository);
    }

    public function canView(User $user, Repository $repository): bool
    {
        return $this->canManage($user, $repository)
            || $user->can(Permissions::REPOSITORIES_VIEW_ANY)
            || $this->viewsAsAdvisor($user, $repository)
            || $this->viewsByCareer($user, $repository);
    }

    public function canViewPrivateFiles(User $user, Repository $repository): bool
    {
        return $this->canManage($user, $repository)
            || $this->viewsAsAdvisor($user, $repository)
            || ($user->can(Permissions::FILES_VIEW_PRIVATE) && $this->canView($user, $repository));
    }

    /**
     * Scopes the user can filter by; the first one is the default.
     *
     * @return list<RepositoryScope>
     */
    public function scopesFor(User $user): array
    {
        $scopes = [];

        if ($user->can(Permissions::REPOSITORIES_VIEW_ANY)) {
            $scopes[] = RepositoryScope::All;
        }

        $scopes[] = RepositoryScope::Mine;

        if ($user->can(Permissions::REPOSITORIES_VIEW_ADVISED)
            && $user->advisorAssignments()->whereNull('released_at')->exists()) {
            $scopes[] = RepositoryScope::Advised;
        }

        if ($user->can(Permissions::REPOSITORIES_VIEW_CAREER) && $user->careerIds()->isNotEmpty()) {
            $scopes[] = RepositoryScope::Career;
        }

        return $scopes;
    }

    /**
     * @return Builder<Repository>
     */
    public function query(User $user, RepositoryScope $scope): Builder
    {
        $query = Repository::query();

        return match ($scope) {
            RepositoryScope::All => $query,
            RepositoryScope::Mine => $query->whereHas(
                'users',
                fn (Builder $users): Builder => $users->whereKey($user->id),
            ),
            RepositoryScope::Advised => $query->whereHas(
                'advisors',
                fn (Builder $advisors): Builder => $advisors
                    ->where('user_id', $user->id)
                    ->whereNull('released_at'),
            ),
            RepositoryScope::Career => $query->whereIn('career_id', $user->careerIds()->all()),
        };
    }

    private function viewsAsAdvisor(User $user, Repository $repository): bool
    {
        return $user->can(Permissions::REPOSITORIES_VIEW_ADVISED)
            && $this->catalog->isActiveAcademicAdvisor($user, $repository);
    }

    private function viewsByCareer(User $user, Repository $repository): bool
    {
        return $repository->career_id !== null
            && $user->can(Permissions::REPOSITORIES_VIEW_CAREER)
            && $user->careerIds()->contains((int) $repository->career_id);
    }
}
