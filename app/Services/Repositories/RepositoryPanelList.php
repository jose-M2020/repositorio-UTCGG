<?php

namespace App\Services\Repositories;

use App\Enums\BusinessAdvisorAcceptanceStatus;
use App\Enums\RepositoryScope;
use App\Models\Career;
use App\Models\EducationLevel;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\User;
use App\Support\Media;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/** Panel list of projects: search, filters and row data (REP-R37). */
class RepositoryPanelList
{
    private const PER_PAGE = 15;

    public function __construct(
        private readonly RepositoryAccess $access,
    ) {}

    /**
     * @param  array{search: string, career: string, project_type: string, education_level: string, visibility: string}  $filters
     */
    public function paginate(User $user, RepositoryScope $scope, array $filters): LengthAwarePaginator
    {
        $query = $this->access->query($user, $scope)
            ->with([
                'users:id,first_name,last_name,second_last_name,user_type',
                'career:id,name',
                'projectType:id,name,requires_academic_advisor',
                'period.academicPeriod:id,name',
                'academicPeriod:id,name',
                'activeAdvisor.advisor:id,first_name,last_name,second_last_name',
                'activeBusinessAdvisor',
            ]);

        // Every word has to match somewhere, so "ana robots" finds Ana's robot.
        foreach (preg_split('/\s+/', $filters['search'], -1, PREG_SPLIT_NO_EMPTY) ?: [] as $word) {
            $like = "%{$word}%";

            $query->where(fn (Builder $match): Builder => $match
                ->where('title', 'like', $like)
                ->orWhere('keywords', 'like', $like)
                ->orWhereHas('users', fn (Builder $users): Builder => $users->where(
                    fn (Builder $name): Builder => $name
                        ->where('first_name', 'like', $like)
                        ->orWhere('last_name', 'like', $like)
                        ->orWhere('second_last_name', 'like', $like),
                )));
        }

        foreach (['career' => 'career', 'project_type' => 'projectType', 'education_level' => 'educationLevel'] as $filter => $relation) {
            if ($filters[$filter] !== '') {
                $query->whereHas($relation, fn (Builder $catalog): Builder => $catalog->where('code', $filters[$filter]));
            }
        }

        if (in_array($filters['visibility'], ['public', 'private'], true)) {
            $query->where('is_public', $filters['visibility'] === 'public');
        }

        return $query
            ->latest('updated_at')
            ->latest('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString()
            ->through(fn (Repository $repository): array => $this->row($repository));
    }

    /**
     * Projects in each scope, before filters.
     *
     * @param  list<RepositoryScope>  $scopes
     * @return list<array{value: string, total: int}>
     */
    public function scopeTotals(User $user, array $scopes): array
    {
        return array_map(fn (RepositoryScope $scope): array => [
            'value' => $scope->value,
            'total' => $this->access->query($user, $scope)->count(),
        ], $scopes);
    }

    /**
     * Only values present in the scope, so no option leads to an empty list.
     *
     * @return array{careers: list<array{value: string, label: string}>, project_types: list<array{value: string, label: string}>, education_levels: list<array{value: string, label: string}>}
     */
    public function filterOptions(User $user, RepositoryScope $scope): array
    {
        $options = fn (string $model, string $column): array => $model::query()
            ->whereIn('id', $this->access->query($user, $scope)->select($column))
            ->orderBy('name')
            ->get(['code', 'name'])
            ->map(fn ($row): array => ['value' => $row->code, 'label' => $row->name])
            ->all();

        return [
            'careers' => $options(Career::class, 'career_id'),
            'project_types' => $options(ProjectType::class, 'project_type_id'),
            'education_levels' => $options(EducationLevel::class, 'education_level_id'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function row(Repository $repository): array
    {
        $cover = $repository->imagePaths()[0] ?? null;
        $businessAdvisor = $repository->activeBusinessAdvisor;

        return [
            'id' => $repository->id,
            'slug' => $repository->slug,
            'title' => $repository->title,
            'description' => $repository->description,
            'is_public' => $repository->is_public,
            'cover_url' => $cover ? Media::url($cover) : null,
            'career' => $repository->career?->name,
            'project_type' => $repository->projectType?->name,
            'academic_period' => ($repository->period?->academicPeriod ?? $repository->academicPeriod)?->name,
            'lead' => $repository->users->firstWhere('id', $repository->lead_user_id)?->fullName(),
            'students_count' => $repository->users->filter(fn (User $member): bool => $member->isAcademicUser())->count(),
            'advisor' => $repository->activeAdvisor?->advisor?->fullName(),
            'needs_advisor' => (bool) $repository->projectType?->requires_academic_advisor
                && $repository->activeAdvisor === null,
            'business_advisor_unconfirmed' => $businessAdvisor !== null
                && $businessAdvisor->acceptance_status !== BusinessAdvisorAcceptanceStatus::Confirmed,
            'updated_at' => $repository->updated_at?->toIso8601String(),
        ];
    }
}
