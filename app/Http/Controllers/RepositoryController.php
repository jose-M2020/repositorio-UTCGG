<?php

namespace App\Http\Controllers;

use App\Enums\ProjectPeriodStatus;
use App\Enums\RepositoryScope;
use App\Http\Middleware\AuthorizeMember;
use App\Http\Middleware\AuthorizeRepositoryViewer;
use App\Http\Requests\StoreRepositoryRequest;
use App\Http\Requests\UpdateRepositoryRequest;
use App\Http\Requests\UpdateRepositoryVisibilityRequest;
use App\Models\AcademicPeriod;
use App\Models\Address;
use App\Models\Career;
use App\Models\Company;
use App\Models\EducationLevel;
use App\Models\File;
use App\Models\ProjectPeriod;
use App\Models\ProjectType;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\RepositoryBusinessAdvisor;
use App\Models\RepositoryCareer;
use App\Models\User;
use App\Services\Advisors\EligibleAdvisorsQuery;
use App\Services\Repositories\RepositoryAccess;
use App\Services\Repositories\RepositoryCreateOptions;
use App\Services\Repositories\RepositoryCreator;
use App\Services\Repositories\RepositoryManageView;
use App\Services\Repositories\RepositoryOrganizationService;
use App\Services\Repositories\RepositoryPanelList;
use App\Services\Repositories\RepositoryReadiness;
use App\Support\Media;
use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RepositoryController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth', only: ['create', 'store', 'edit', 'update', 'updateVisibility', 'destroy', 'mine', 'showByUser']),
            new Middleware(Permissions::ability(Permissions::REPOSITORIES_CREATE), only: ['create', 'store']),
            new Middleware(Permissions::ability(Permissions::REPOSITORIES_EDIT), only: ['edit', 'update', 'updateVisibility']),
            new Middleware(Permissions::ability(Permissions::REPOSITORIES_DESTROY), only: ['destroy']),
            new Middleware(AuthorizeMember::class, only: ['edit', 'update', 'updateVisibility', 'destroy']),
            new Middleware(AuthorizeRepositoryViewer::class, only: ['showByUser']),
        ];
    }

    public function index(Request $request): Response
    {
        $search = $request->string('query')->toString();
        $searchField = $request->string('search_field')->toString() ?: 'title';
        $careers = array_values(array_filter((array) $request->input('career', [])));
        $projectTypes = array_values(array_filter((array) $request->input('project_type', [])));
        $academicDegrees = array_values(array_filter((array) $request->input('academic_degree', [])));
        $years = array_values(array_filter((array) $request->input('year', [])));

        $repositories = Repository::query()
            ->with('users:id,first_name,last_name,second_last_name,email')
            ->with([
                'career:id,code',
                'projectType:id,code',
                'educationLevel:id,code',
            ])
            ->latest()
            ->where('is_public', true)
            ->when($search !== '', function ($query) use ($search, $searchField): void {
                if ($searchField === 'description') {
                    $query->where('description', 'like', "%{$search}%");

                    return;
                }

                if ($searchField === 'author') {
                    $query->whereHas('users', function ($users) use ($search): void {
                        $users->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('second_last_name', 'like', "%{$search}%");
                    });

                    return;
                }

                $query->where('title', 'like', "%{$search}%");
            })
            ->when($careers !== [], fn ($query) => $query->whereHas(
                'career',
                fn ($careerQuery) => $careerQuery->whereIn('code', $careers),
            ))
            ->when($projectTypes !== [], fn ($query) => $query->whereHas(
                'projectType',
                fn ($typeQuery) => $typeQuery->whereIn('code', $projectTypes),
            ))
            ->when($academicDegrees !== [], fn ($query) => $query->whereHas(
                'educationLevel',
                fn ($levelQuery) => $levelQuery->whereIn('code', $academicDegrees),
            ))
            ->when(
                count($years) === 2 && $years[0] !== '' && $years[1] !== '',
                fn ($query) => $query->whereBetween('created_at', [$years[0], $years[1]]),
            )
            ->paginate(15)
            ->withQueryString()
            ->through(function (Repository $repository): array {
                $images = json_decode($repository->images ?? '[]', true) ?: [];

                return [
                    'id' => $repository->id,
                    'title' => $repository->title,
                    'slug' => $repository->slug,
                    'description' => $repository->description,
                    'career' => $repository->career?->code ?? '—',
                    'project_type' => $repository->projectType?->code ?? '—',
                    'academic_degree' => $repository->educationLevel?->code ?? '—',
                    'is_public' => $repository->is_public,
                    'created_at' => $repository->created_at?->toDateTimeString(),
                    'cover_url' => Media::url($images[0] ?? null),
                    'users' => $repository->users->map(fn (User $user) => [
                        'id' => $user->id,
                        'first_name' => $user->first_name,
                        'last_name' => $user->last_name,
                        'second_last_name' => $user->second_last_name,
                        'email' => $user->email,
                    ])->values()->all(),
                ];
            });

        return Inertia::render('public/repositories/index', [
            'repositories' => $repositories,
            'filters' => [
                'query' => $search,
                'search_field' => $searchField,
                'career' => $careers,
                'project_type' => $projectTypes,
                'academic_degree' => $academicDegrees,
                'year' => $years,
            ],
            'lookups' => $this->lookups(),
        ]);
    }

    public function create(Request $request, RepositoryCreateOptions $createOptions): Response
    {
        return Inertia::render('panel/repositories/create', [
            'options' => $createOptions->forUser($request->user()),
        ]);
    }

    public function store(StoreRepositoryRequest $request, RepositoryCreator $creator): RedirectResponse
    {
        $title = $request->string('title')->toString();

        // Advisors / company are attached later from the manage panel.
        $repository = $creator->create(
            $request->user(),
            [
                'title' => $title,
                'slug' => $this->uniqueSlug($title),
                'description' => $request->string('description')->toString(),
                'keywords' => $request->string('keywords')->toString(),
            ],
            $request->safe(['project_period_id', 'project_type', 'lead_user_id', 'career', 'academic_degree']),
            array_map('intval', $request->validated('member_ids') ?? []),
        );

        return redirect()
            ->route('repositories.account.show', $repository)
            ->with('status', 'Repositorio creado exitosamente.');
    }

    public function show(Repository $repository): Response
    {
        $user = auth()->user();
        $isMember = $user
            ? $repository->users()->whereKey($user->id)->exists()
            : false;

        if (! $repository->is_public && ! ($user?->hasRole('admin') || $isMember)) {
            abort(404);
        }

        $repository->load([
            'users:id,first_name,last_name,second_last_name,email,user_type',
            'files' => fn ($query) => $query->where('is_public', true),
        ]);

        $related = Repository::query()
            ->where('career_id', $repository->career_id)
            ->whereKeyNot($repository->id)
            ->where('is_public', true)
            ->inRandomOrder()
            ->limit(6)
            ->with('career:id,code')
            ->get(['id', 'title', 'slug', 'career_id'])
            ->map(fn (Repository $relatedRepo) => [
                'id' => $relatedRepo->id,
                'title' => $relatedRepo->title,
                'slug' => $relatedRepo->slug,
                'career' => $relatedRepo->career?->code ?? '—',
            ])
            ->values()
            ->all();

        return Inertia::render('public/repositories/show', [
            'repository' => $this->serializeRepository(
                $repository,
                includeBusinessAdvisor: false,
                includeAccountDetails: false,
            ),
            'related' => $related,
        ]);
    }

    public function mine(Request $request, RepositoryAccess $access, RepositoryPanelList $list): Response
    {
        $user = $request->user();
        $scopes = $access->scopesFor($user);
        $requested = $request->enum('scope', RepositoryScope::class);
        $scope = in_array($requested, $scopes, true) ? $requested : $scopes[0];
        $filters = [
            'search' => $request->string('search')->trim()->toString(),
            'career' => $request->string('career')->toString(),
            'project_type' => $request->string('project_type')->toString(),
            'education_level' => $request->string('education_level')->toString(),
            'visibility' => $request->string('visibility')->toString(),
        ];

        return Inertia::render('panel/repositories/mine', [
            'repositories' => $list->paginate($user, $scope, $filters),
            'scope' => $scope->value,
            'scopes' => $list->scopeTotals($user, $scopes),
            'filters' => $filters,
            'filterOptions' => $list->filterOptions($user, $scope),
        ]);
    }

    public function showByUser(
        Repository $repository,
        EligibleAdvisorsQuery $eligibleAdvisorsQuery,
        RepositoryManageView $manageView,
        RepositoryAccess $access,
    ): Response {
        $canViewPrivateFiles = $access->canViewPrivateFiles(request()->user(), $repository);

        $repository->load([
            'users.studentProfile.career:id,name',
            'files' => fn ($query) => $query->when(
                ! $canViewPrivateFiles,
                fn ($files) => $files->where('is_public', true),
            ),
            'activeAdvisor.advisor:id,first_name,last_name,second_last_name,email',
            'activeCoAdvisors.advisor:id,first_name,last_name,second_last_name,email',
            'advisors' => fn ($query) => $query->latest('assigned_at')->with('advisor:id,first_name,last_name,second_last_name,email'),
            'period.academicPeriod',
            'projectType',
        ])->loadCount('files');

        $activeAdvisorIds = collect([
            $repository->activeAdvisor?->user_id,
            ...$repository->activeCoAdvisors->pluck('user_id'),
        ])->filter()->map(fn ($id): int => (int) $id)->all();

        $eligibleAdvisors = $repository->project_period_id
            ? $eligibleAdvisorsQuery->forRepository($repository, requireCapacity: false)
                ->reject(fn (array $row): bool => in_array((int) $row['user']->id, $activeAdvisorIds, true))
                ->map(fn (array $row): array => [
                    'id' => (int) $row['user']->id,
                    'name' => $row['user']->fullName(),
                    'load' => $row['load'],
                    'capacity' => $row['capacity'],
                    'label' => sprintf('%s (%d/%d)', $row['user']->fullName(), $row['load'], $row['capacity']),
                ])
                ->values()
                ->all()
            : [];

        $careerOptions = Career::query()
            ->active()
            ->ordered()
            ->whereKeyNot($repository->career_id)
            ->get(['id', 'code', 'name'])
            ->map(fn (Career $career): array => [
                'id' => $career->id,
                'code' => $career->code,
                'name' => $career->name,
            ])
            ->values()
            ->all();

        return Inertia::render('panel/repositories/manage', [
            'repository' => $manageView->decorate(
                $repository,
                $this->serializeRepository($repository),
                request()->user(),
            ),
            'eligibleAdvisors' => $eligibleAdvisors,
            'careerOptions' => $careerOptions,
            'lookups' => $this->lookups(),
        ]);
    }

    public function updateVisibility(
        UpdateRepositoryVisibilityRequest $request,
        Repository $repository,
    ): RedirectResponse {
        $repository->update([
            'is_public' => $request->string('visibility')->toString() === 'public',
        ]);

        return back()->with('status', 'Visibilidad actualizada.');
    }

    public function edit(Repository $repository): Response
    {
        return Inertia::render('panel/repositories/edit', [
            'repository' => [
                ...$this->serializeRepository($repository),
                'can_edit_academic' => request()->user()->hasRole(UserRoles::ADMIN),
                'visibility' => $repository->is_public ? 'public' : 'private',
            ],
            'lookups' => $this->lookups(),
        ]);
    }

    public function update(
        UpdateRepositoryRequest $request,
        Repository $repository,
        RepositoryOrganizationService $organizationService,
    ): RedirectResponse {
        $validated = $request->safe()->except([
            'visibility',
            'career',
            'project_type',
            'academic_degree',
            'project_period_id',
            'company',
            'business_advisor',
        ]);

        // Partial update: only the fields present in the request are saved.
        $attributes = $validated;

        if ($request->has('title')) {
            $attributes['slug'] = $this->uniqueSlug($request->string('title')->toString(), $repository->id);
        }

        if ($request->has('career')) {
            $attributes['career_id'] = $this->careerIdByCode($request->string('career')->toString());
        }

        if ($request->has('project_type')) {
            $attributes['project_type_id'] = $this->projectTypeIdByCode($request->string('project_type')->toString());
        }

        if ($request->has('academic_degree')) {
            $attributes['education_level_id'] = $this->educationLevelIdByCode($request->string('academic_degree')->toString());
        }

        if ($request->has('project_period_id')) {
            $attributes['project_period_id'] = $request->input('project_period_id');
        }

        if ($request->has('visibility')) {
            $attributes['is_public'] = $request->string('visibility')->toString() === 'public';
        }

        $repository->update($attributes);

        if ($request->has('company') || $request->has('business_advisor')) {
            $organizationService->sync(
                $repository,
                $request->input('company'),
                $request->input('business_advisor'),
                $request->user(),
            );
        }

        $tab = $request->string('return_tab')->toString();
        $parameters = ['repository' => $repository];

        if (in_array($tab, ['overview', 'team', 'files', 'settings'], true)) {
            $parameters['tab'] = $tab;
        }

        return redirect()
            ->route('repositories.account.show', $parameters)
            ->with('status', 'Repositorio actualizado exitosamente.');
    }

    public function destroy(Repository $repository): RedirectResponse
    {
        $repository->delete();

        return redirect()
            ->route('repositories.mine')
            ->with('status', 'Repositorio eliminado exitosamente.');
    }

    private function uniqueSlug(string $nombre, ?int $ignoreId = null): string
    {
        $base = Str::slug($nombre) ?: 'repository';
        $slug = $base;
        $suffix = 1;

        while (
            Repository::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /**
     * @return array{
     *     careers: array<string, string>,
     *     project_types: array<string, string>,
     *     education_levels: array<string, string>,
     *     project_types_meta: list<array{code: string, requires_academic_advisor: bool}>,
     *     open_periods: list<array{id: int, name: string, project_type_code: string}>
     * }
     */
    private function lookups(): array
    {
        $projectTypes = ProjectType::query()
            ->active()
            ->ordered()
            ->get(['id', 'code', 'name', 'requires_academic_advisor', 'requires_business_advisor']);

        $openPeriods = ProjectPeriod::query()
            ->where('status', ProjectPeriodStatus::Open->value)
            ->with(['projectType:id,code', 'academicPeriod:id,name'])
            ->orderBy('id')
            ->get(['id', 'name', 'project_type_id', 'academic_period_id'])
            ->map(fn (ProjectPeriod $period): array => [
                'id' => $period->id,
                'name' => $period->display_name,
                'project_type_code' => $period->projectType?->code ?? '',
            ])
            ->values()
            ->all();

        return [
            'careers' => Career::optionsByCode(),
            'project_types' => $projectTypes->pluck('name', 'code')->all(),
            'education_levels' => EducationLevel::optionsByCode(),
            'project_types_meta' => $projectTypes
                ->map(fn (ProjectType $type): array => [
                    'code' => $type->code,
                    'requires_academic_advisor' => $type->requires_academic_advisor,
                    'requires_business_advisor' => $type->requires_business_advisor,
                ])
                ->values()
                ->all(),
            'open_periods' => $openPeriods,
        ];
    }

    private function careerIdByCode(string $code): ?int
    {
        return Career::query()->where('code', $code)->value('id');
    }

    private function projectTypeIdByCode(string $code): ?int
    {
        return ProjectType::query()->where('code', $code)->value('id');
    }

    private function educationLevelIdByCode(string $code): ?int
    {
        return EducationLevel::query()->where('code', $code)->value('id');
    }

    /**
     * @return array{id: int, full_name: string, job_title: string|null, company_name: string|null, acceptance_status_label: string, assigned_at: string|null, released_at: string|null}
     */
    private function serializeBusinessAdvisorHistoryItem(RepositoryBusinessAdvisor $assignment): array
    {
        $snapshot = $assignment->displaySnapshot();

        return [
            'id' => $assignment->id,
            'full_name' => $assignment->fullName(),
            'job_title' => $snapshot['job_title'] ?? null,
            'company_name' => $snapshot['company']['name'] ?? null,
            'acceptance_status_label' => $assignment->acceptance_status->label(),
            'assigned_at' => $assignment->assigned_at?->toIso8601String(),
            'released_at' => $assignment->released_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeRepository(
        Repository $repository,
        bool $includeBusinessAdvisor = true,
        ?RepositoryReadiness $readiness = null,
        bool $includeAccountDetails = true,
    ): array {
        $repository->loadMissing([
            'career:id,code,name',
            'repositoryCareers.career:id,code,name',
            'projectType:id,code,name,requires_academic_advisor,requires_business_advisor,has_open_team',
            'educationLevel:id,code,name',
            'period.academicPeriod',
            'academicPeriod',
            'curriculumRequirement.curriculum:id,name',
            'company.address',
            'users.studentProfile.career:id,name',
            'activeBusinessAdvisor.businessAdvisor',
            'activeAdvisor.advisor:id,first_name,last_name,second_last_name,email',
            'activeCoAdvisors.advisor:id,first_name,last_name,second_last_name,email',
            'advisors' => fn ($query) => $query->latest('assigned_at')->with('advisor:id,first_name,last_name,second_last_name,email'),
        ]);

        if ($includeBusinessAdvisor) {
            $repository->loadMissing([
                'businessAdvisors' => fn ($query) => $query->latest('assigned_at'),
            ]);
        }

        $readiness ??= app(RepositoryReadiness::class);

        $imagePaths = json_decode($repository->images ?? '[]', true) ?: [];
        $businessAdvisor = $includeBusinessAdvisor ? $repository->activeBusinessAdvisor : null;
        $companyAddress = $repository->company?->address;
        $snapshot = $businessAdvisor?->displaySnapshot() ?? [];

        return [
            'id' => $repository->id,
            'title' => $repository->title,
            'slug' => $repository->slug,
            'description' => $repository->description,
            'project_type' => $repository->projectType?->code ?? '—',
            'project_type_name' => $repository->projectType?->name,
            'requires_academic_advisor' => (bool) $repository->projectType?->requires_academic_advisor,
            'requires_business_advisor' => (bool) $repository->projectType?->requires_business_advisor,
            'academic_degree' => $repository->educationLevel?->code ?? '—',
            'academic_degree_name' => $repository->educationLevel?->name,
            'keywords' => $repository->keywords,
            'is_public' => $repository->is_public,
            'career' => $repository->career?->code ?? '—',
            'career_name' => $repository->career?->name,
            'additional_careers' => $repository->repositoryCareers
                ->map(fn (RepositoryCareer $link): array => [
                    'id' => $link->id,
                    'career_id' => $link->career_id,
                    'code' => $link->career?->code ?? '—',
                    'name' => $link->career?->name ?? '—',
                ])
                ->values()
                ->all(),
            'project_period_id' => $repository->project_period_id,
            'project_period' => $repository->period ? [
                'id' => $repository->period->id,
                'name' => $repository->period->name ?: $repository->period->display_name,
                'status' => $repository->period->status->value,
                'status_label' => $repository->period->status->label(),
                'starts_at' => $repository->period->effective_starts_at?->toDateString(),
                'ends_at' => $repository->period->effective_ends_at?->toDateString(),
            ] : null,
            'academic_period' => $this->serializeAcademicPeriod(
                $repository->period?->academicPeriod ?? $repository->academicPeriod,
            ),
            'term_number' => $repository->term_number,
            'in_plan' => $repository->curriculum_requirement_id !== null,
            'curriculum' => $repository->curriculumRequirement?->curriculum ? [
                'id' => $repository->curriculumRequirement->curriculum->id,
                'name' => $repository->curriculumRequirement->curriculum->name,
            ] : null,
            'files_count' => (int) ($repository->files_count ?? ($repository->relationLoaded('files') ? $repository->files->count() : 0)),
            'readiness' => $readiness->forRepository($repository),
            'created_at' => $repository->created_at?->toIso8601String(),
            'updated_at' => $repository->updated_at?->toIso8601String(),
            'active_advisor' => $repository->activeAdvisor
                ? $this->serializeAdvisorAssignment($repository->activeAdvisor, $includeAccountDetails)
                : null,
            'active_co_advisors' => $repository->activeCoAdvisors
                ->map(fn (RepositoryAdvisor $assignment): array => $this->serializeAdvisorAssignment($assignment, $includeAccountDetails))
                ->values()
                ->all(),
            'advisor_history' => $repository->relationLoaded('advisors')
                ? $repository->advisors
                    ->map(fn (RepositoryAdvisor $assignment): array => $this->serializeAdvisorAssignment($assignment, $includeAccountDetails, includeReleased: true))
                    ->values()
                    ->all()
                : [],
            'company' => $this->serializeCompany($repository->company, $companyAddress, $includeAccountDetails),
            'business_advisor' => $businessAdvisor ? [
                'id' => $businessAdvisor->id,
                'business_advisor_id' => $businessAdvisor->business_advisor_id,
                'affiliation_id' => $businessAdvisor->business_advisor_affiliation_id,
                'first_name' => $snapshot['first_name'] ?? null,
                'last_name' => $snapshot['last_name'] ?? null,
                'second_last_name' => $snapshot['second_last_name'] ?? null,
                'email' => $snapshot['email'] ?? null,
                'phone' => $snapshot['phone'] ?? null,
                'job_title' => $snapshot['job_title'] ?? null,
                'department' => $snapshot['department'] ?? null,
                'notes' => $businessAdvisor->notes,
                'acceptance_status' => $businessAdvisor->acceptance_status->value,
                'acceptance_status_label' => $businessAdvisor->acceptance_status->label(),
                'confirmed_via' => $businessAdvisor->confirmed_via?->value,
                'confirmed_via_label' => $businessAdvisor->confirmed_via?->label(),
                'confirmed_at' => $businessAdvisor->confirmed_at?->toIso8601String(),
                'confirmation_expires_at' => $businessAdvisor->confirmation_expires_at?->toIso8601String(),
                'full_name' => $businessAdvisor->fullName(),
                'catalog_status' => $businessAdvisor->businessAdvisor?->status?->value,
                'catalog_status_label' => $businessAdvisor->businessAdvisor?->status?->label(),
            ] : null,
            'business_advisor_history' => $includeBusinessAdvisor
                ? $repository->businessAdvisors
                    ->map(fn (RepositoryBusinessAdvisor $assignment): array => $this->serializeBusinessAdvisorHistoryItem($assignment))
                    ->values()
                    ->all()
                : [],
            'generation' => $repository->generation,
            'created_by' => $repository->created_by,
            'images' => $imagePaths,
            'image_urls' => array_map(
                static fn (string $path): string => Media::url($path),
                $imagePaths,
            ),
            'cover_url' => Media::url($imagePaths[0] ?? null),
            'files' => $repository->relationLoaded('files')
                ? $repository->files->map(fn (File $file) => [
                    'id' => $file->id,
                    'original_name' => $file->original_name,
                    'file_type' => $file->file_type,
                    'is_public' => $file->is_public,
                    'url' => Media::url($file->file_path),
                ])->values()->all()
                : [],
            'users' => $repository->relationLoaded('users')
                ? $repository->users->map(fn (User $user) => [
                    'id' => $user->id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'second_last_name' => $user->second_last_name,
                    'email' => $user->email,
                    'career_name' => $user->studentProfile?->career?->name,
                    'is_responsible' => ! $user->isAcademicUser(),
                    'is_lead' => (int) $repository->lead_user_id === (int) $user->id,
                ])->values()->all()
                : [],
        ];
    }

    /**
     * @return array{id: int, name: string, status: string, status_label: string, starts_at: string|null, ends_at: string|null}|null
     */
    private function serializeAcademicPeriod(?AcademicPeriod $period): ?array
    {
        if ($period === null) {
            return null;
        }

        return [
            'id' => $period->id,
            'name' => $period->name,
            'status' => $period->status->value,
            'status_label' => $period->status->label(),
            'starts_at' => $period->starts_at?->toDateString(),
            'ends_at' => $period->ends_at?->toDateString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeAdvisorAssignment(
        RepositoryAdvisor $assignment,
        bool $includeAccountDetails,
        bool $includeReleased = false,
    ): array {
        $payload = [
            'id' => $assignment->id,
            'user_id' => $assignment->user_id,
            'name' => $assignment->advisor?->fullName(),
            'role' => $assignment->role->value,
            'role_label' => $assignment->role->label(),
            'assigned_at' => $assignment->assigned_at?->toIso8601String(),
            'override_reason' => $assignment->override_reason,
        ];

        if ($includeAccountDetails) {
            $payload['email'] = $assignment->advisor?->email;
        }

        if ($includeReleased) {
            $payload['released_at'] = $assignment->released_at?->toIso8601String();
        }

        return $payload;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function serializeCompany(?Company $company, ?Address $address, bool $includeAccountDetails): ?array
    {
        if ($company === null) {
            return null;
        }

        $payload = [
            'id' => $company->id,
            'name' => $company->name,
            'status' => $company->status?->value,
            'status_label' => $company->status?->label(),
        ];

        if (! $includeAccountDetails) {
            return $payload;
        }

        return [
            ...$payload,
            'rfc' => $company->rfc,
            'sector' => $company->sector,
            'phone' => $company->phone,
            'email' => $company->email,
            'notes' => $company->notes,
            'address' => $address ? [
                'id' => $address->id,
                'street_line' => $address->street_line,
                'street_line_2' => $address->street_line_2,
                'neighborhood' => $address->neighborhood,
                'city' => $address->city,
                'state' => $address->state,
                'postal_code' => $address->postal_code,
                'country' => $address->country,
                'references' => $address->references,
                'formatted' => $address->format(),
            ] : null,
        ];
    }
}
