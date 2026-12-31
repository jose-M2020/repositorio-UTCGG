<?php

namespace App\Models;

use App\Enums\AdvisorRole;
use App\Observers\RepositoryObserver;
use App\Support\UserRoles;
use Database\Factories\RepositoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string $description
 * @property string $keywords
 * @property bool $is_public
 * @property Carbon|null $featured_at
 * @property int|null $career_id
 * @property int|null $project_type_id
 * @property int|null $education_level_id
 * @property int|null $project_period_id
 * @property int|null $lead_user_id
 * @property int|null $company_id
 * @property string|null $generation
 * @property string|null $images
 * @property string $created_by
 * @property int|null $academic_period_id
 * @property int|null $curriculum_requirement_id
 * @property int|null $term_number
 */
#[ObservedBy([RepositoryObserver::class])]
#[Fillable([
    'title',
    'slug',
    'description',
    'keywords',
    'is_public',
    'career_id',
    'project_type_id',
    'education_level_id',
    'project_period_id',
    'lead_user_id',
    'academic_period_id',
    'curriculum_requirement_id',
    'term_number',
    'company_id',
    'generation',
    'images',
    'created_by',
])]
class Repository extends Model
{
    /** @use HasFactory<RepositoryFactory> */
    use HasFactory;

    /** Cover images allowed per repository (FILE-R7). */
    public const MAX_IMAGES = 5;

    protected $table = 'repositories';

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
            'featured_at' => 'datetime',
        ];
    }

    /**
     * Stored cover image paths; the first one is the cover.
     *
     * @return list<string>
     */
    public function imagePaths(): array
    {
        $images = json_decode($this->images ?? '[]', true);

        return is_array($images) ? array_values($images) : [];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Every word has to match one of the columns or a member's name, so
     * "ana robots" finds Ana's robot.
     *
     * @param  list<string>  $columns
     */
    public function scopeMatchingSearch(Builder $query, string $search, array $columns): Builder
    {
        foreach (preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $word) {
            $like = "%{$word}%";

            $query->where(fn (Builder $match): Builder => $match
                ->whereAny($columns, 'like', $like)
                ->orWhereHas('users', fn (Builder $users): Builder => $users
                    ->whereAny(['first_name', 'last_name', 'second_last_name'], 'like', $like)));
        }

        return $query;
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'repository_user')->withTimestamps();
    }

    /**
     * Project types with an open team accept active academic users of any
     * career and term.
     */
    public function hasOpenTeam(): bool
    {
        return (bool) $this->projectType?->has_open_team;
    }

    /**
     * Careers that can join the team, or null when any career can (open team).
     *
     * @return list<int>|null
     */
    public function teamCareerIds(): ?array
    {
        return $this->hasOpenTeam() ? null : $this->memberCareerIds();
    }

    /** With an open team, only the lead, the staff responsible and admins change it (REP-R32). */
    public function teamCanBeManagedBy(User $member): bool
    {
        return ! $this->hasOpenTeam()
            || ! $member->isAcademicUser()
            || $member->hasRole(UserRoles::ADMIN)
            || (int) $this->lead_user_id === (int) $member->id;
    }

    public function files(): HasMany
    {
        return $this->hasMany(File::class);
    }

    public function career(): BelongsTo
    {
        return $this->belongsTo(Career::class);
    }

    public function projectType(): BelongsTo
    {
        return $this->belongsTo(ProjectType::class);
    }

    public function educationLevel(): BelongsTo
    {
        return $this->belongsTo(EducationLevel::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(ProjectPeriod::class, 'project_period_id');
    }

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function curriculumRequirement(): BelongsTo
    {
        return $this->belongsTo(CurriculumRequirement::class);
    }

    public function repositoryCareers(): HasMany
    {
        return $this->hasMany(RepositoryCareer::class);
    }

    public function additionalCareers(): BelongsToMany
    {
        return $this->belongsToMany(Career::class, 'repository_careers')
            ->withTimestamps();
    }

    /**
     * Careers whose students can join the team: the main career plus the
     * additional ones (REP-R18). Academic advisors stay main-career only (ADV-R6).
     *
     * @return list<int>
     */
    public function memberCareerIds(): array
    {
        $this->loadMissing('additionalCareers:id');

        return collect([$this->career_id])
            ->merge($this->additionalCareers->pluck('id'))
            ->filter()
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();
    }

    public function advisors(): HasMany
    {
        return $this->hasMany(RepositoryAdvisor::class);
    }

    public function activeAdvisor(): HasOne
    {
        return $this->hasOne(RepositoryAdvisor::class)->ofMany(
            ['assigned_at' => 'MAX'],
            function ($query): void {
                $query->where('role', AdvisorRole::Primary->value)
                    ->whereNull('released_at');
            },
        );
    }

    public function activeCoAdvisors(): HasMany
    {
        return $this->hasMany(RepositoryAdvisor::class)
            ->where('role', AdvisorRole::CoAdvisor->value)
            ->whereNull('released_at')
            ->latest('assigned_at');
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function businessAdvisors(): HasMany
    {
        return $this->hasMany(RepositoryBusinessAdvisor::class);
    }

    public function activeBusinessAdvisor(): HasOne
    {
        return $this->hasOne(RepositoryBusinessAdvisor::class)
            ->where('is_primary', true)
            ->whereNull('released_at')
            ->latestOfMany('assigned_at');
    }
}
