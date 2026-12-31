<?php

namespace App\Services\Repositories;

use App\Models\Career;
use App\Models\File;
use App\Models\Repository;
use App\Models\User;
use App\Support\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

/** Content of the public home page, taken only from public projects (REP-R39). */
class PublicHomeData
{
    private const LATEST_LIMIT = 4;

    private const TOPICS_LIMIT = 4;

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $featured = $this->publicProjects()
            ->whereNotNull('featured_at')
            ->latest('featured_at')
            ->latest('id')
            ->get();
        $latest = $this->publicProjects()
            ->whereKeyNot($featured->modelKeys())
            ->latest()
            ->latest('id')
            ->limit(self::LATEST_LIMIT)
            ->get();

        return [
            'latest' => $latest->map($this->project(...))->all(),
            'featured' => $featured->map($this->project(...))->all(),
            'stats' => $this->stats(),
            'careers' => Career::homeCards(),
            'topics' => $this->topics(),
        ];
    }

    /**
     * @return Builder<Repository>
     */
    private function publicProjects(): Builder
    {
        return Repository::query()
            ->where('is_public', true)
            ->with([
                'career:id,name',
                'projectType:id,name',
                'academicPeriod:id,starts_at',
                'users:id,first_name,last_name,user_type',
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function project(Repository $repository): array
    {
        return [
            'id' => $repository->id,
            'title' => $repository->title,
            'slug' => $repository->slug,
            'description' => $repository->description,
            'career' => $repository->career?->name,
            'project_type' => $repository->projectType?->name,
            'year' => $repository->academicPeriod?->starts_at?->year,
            'has_cover' => $repository->imagePaths() !== [],
            'cover_url' => Media::url($repository->imagePaths()[0] ?? null),
            'authors' => $repository->users
                ->filter(fn (User $member): bool => $member->isAcademicUser())
                ->map(fn (User $author): string => trim("{$author->first_name} {$author->last_name}"))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array{projects: int, documents: int, authors: int, careers: int}
     */
    private function stats(): array
    {
        $isPublic = fn (Builder $query): Builder => $query->where('is_public', true);

        return [
            'projects' => Repository::query()->where('is_public', true)->count(),
            'documents' => File::query()->where('is_public', true)->whereHas('repository', $isPublic)->count(),
            'authors' => User::query()->academicUsers()->whereHas('repositories', $isPublic)->count(),
            'careers' => Repository::query()->where('is_public', true)->distinct()->count('career_id'),
        ];
    }

    /**
     * Most used keywords; they are stored as comma-separated text.
     *
     * @return list<string>
     */
    private function topics(): array
    {
        return Repository::query()
            ->where('is_public', true)
            ->pluck('keywords')
            ->flatMap(fn (?string $keywords): array => array_unique(array_map(
                fn (string $keyword): string => Str::lower(trim($keyword)),
                explode(',', $keywords ?? ''),
            )))
            ->filter()
            ->countBy()
            ->sortDesc()
            ->take(self::TOPICS_LIMIT)
            ->keys()
            ->map(fn (int|string $topic): string => (string) $topic)
            ->all();
    }
}
