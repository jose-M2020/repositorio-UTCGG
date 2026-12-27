<?php

namespace App\Http\Controllers;

use App\Actions\Users\ChangeUserRole;
use App\Actions\Users\CreateUser;
use App\Actions\Users\EnsureCanManageUser;
use App\Actions\Users\SendUserPasswordLink;
use App\Actions\Users\ToggleUserActive;
use App\Actions\Users\ToggleUserCanBeAdvisor;
use App\Actions\Users\UpdateUserProfile;
use App\Enums\AcademicStatus;
use App\Enums\CareerPosition;
use App\Enums\UserAccountStatus;
use App\Enums\UserType;
use App\Http\Requests\ChangeUserRoleRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\AcademicPeriod;
use App\Models\Career;
use App\Models\Repository;
use App\Models\Role;
use App\Models\User;
use App\Services\Repositories\RepositoryPeriodGuard;
use App\Services\Users\UserShow\UserShowPresenter;
use App\Support\Permissions;
use App\Support\UserRoles;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;

class UserController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware(Permissions::ability(Permissions::USERS_INDEX), only: ['index']),
            new Middleware(Permissions::ability(Permissions::USERS_CREATE), only: ['store']),
            new Middleware(Permissions::ability(Permissions::USERS_EDIT), only: ['update', 'toggleCanBeAdvisor']),
            new Middleware(Permissions::ability(Permissions::USERS_UPDATE_ROLE), only: ['updateRole']),
            new Middleware(Permissions::ability(Permissions::USERS_TOGGLE_ACTIVE), only: ['toggleActive']),
            new Middleware(Permissions::ability(Permissions::USERS_PASSWORD_LINK), only: ['sendPasswordLink']),
            new Middleware(Permissions::ability(Permissions::USERS_DESTROY), only: ['destroy']),
            new Middleware(Permissions::ability(Permissions::USERS_SEARCH), only: ['search']),
        ];
    }

    public function index(Request $request): Response
    {
        $authUser = $request->user();
        $name = $request->string('name')->toString();
        $email = $request->string('email')->toString();
        $careers = array_values(array_filter((array) $request->input('career', [])));
        $assignableRoleNames = UserRoles::assignableBy($authUser);
        $roles = array_values(array_filter(
            (array) $request->input('role', []),
            fn ($role): bool => is_string($role)
                && $role !== ''
                && $role !== 'all'
                && in_array($role, $assignableRoleNames, true),
        ));
        $allowedStatuses = array_column(UserAccountStatus::cases(), 'value');
        $statuses = array_values(array_filter(
            (array) $request->input('status', []),
            fn ($status): bool => is_string($status) && in_array($status, $allowedStatuses, true),
        ));
        $allowedUserTypes = array_column(UserType::cases(), 'value');
        $userType = $request->string('user_type')->toString();
        if (! in_array($userType, $allowedUserTypes, true)) {
            $userType = '';
        }
        $allowedAcademicStatuses = array_column(AcademicStatus::cases(), 'value');
        $academicStatuses = array_values(array_filter(
            (array) $request->input('academic_status', []),
            fn ($status): bool => is_string($status) && in_array($status, $allowedAcademicStatuses, true),
        ));
        $dateRange = array_values((array) $request->input('date_range', ['', '']));
        $date = $request->string('date')->toString();
        $hasDateRange = ($dateRange[0] ?? '') !== '' && ($dateRange[1] ?? '') !== '';

        $managedCareerIds = collect();
        if (UserRoles::isCareerScoped($authUser) && $authUser) {
            $managedCareerIds = $authUser->managedCareerIds();
            $careers = [];
        }

        $users = User::query()
            ->with('roles:id,name')
            ->with([
                'studentProfile:id,user_id,career_id,student_number,generation,current_term,academic_status',
                'studentProfile.career:id,code',
                'teacherProfile:id,user_id,employee_number,can_be_advisor',
                'staffProfile:id,user_id,job_title',
                'activeCareerAssignments.career:id,code',
            ])
            ->latest('id')
            ->whereKeyNot($authUser->getKey())
            ->when(
                UserRoles::isCareerScoped($authUser) && $managedCareerIds->isNotEmpty(),
                fn ($query) => $query->inCareers($managedCareerIds->all()),
            )
            ->when($userType !== '', fn ($query) => $query->where('user_type', $userType))
            ->when($name !== '', function ($query) use ($name): void {
                $query->where(function ($inner) use ($name): void {
                    $inner->where('first_name', 'like', "%{$name}%")
                        ->orWhere('last_name', 'like', "%{$name}%")
                        ->orWhere('second_last_name', 'like', "%{$name}%");
                });
            })
            ->when($email !== '', fn ($query) => $query->where('email', 'like', "%{$email}%"))
            ->when($careers !== [], fn ($query) => $query->whereCareerCodes($careers))
            ->when($roles !== [], fn ($query) => $query->role($roles))
            ->when($statuses !== [], fn ($query) => $query->whereIn('status', $statuses))
            ->when($academicStatuses !== [], function ($query) use ($academicStatuses): void {
                $query->whereHas(
                    'studentProfile',
                    fn ($profile) => $profile->whereIn('academic_status', $academicStatuses),
                );
            })
            ->when($hasDateRange, function ($query) use ($dateRange): void {
                $query->whereDate('created_at', '>=', $dateRange[0])
                    ->whereDate('created_at', '<=', $dateRange[1]);
            })
            ->when(! $hasDateRange && $date !== '', function ($query) use ($date): void {
                if ($date === 'today') {
                    $query->whereDate('created_at', now()->toDateString());

                    return;
                }

                if ($date === 'week') {
                    $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);

                    return;
                }

                if ($date === 'month') {
                    $query->whereMonth('created_at', now()->month)
                        ->whereYear('created_at', now()->year);

                    return;
                }

                if ($date === 'year') {
                    $query->whereYear('created_at', now()->year);
                }
            })
            ->paginate(10, ['id', 'first_name', 'last_name', 'second_last_name', 'email', 'phone', 'user_type', 'status', 'created_at'])
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'first_name' => $user->first_name,
                'last_name' => $user->last_name,
                'second_last_name' => $user->second_last_name,
                'email' => $user->email,
                'phone' => $user->phone,
                'student_number' => $user->studentProfile?->student_number,
                'employee_number' => $user->teacherProfile?->employee_number,
                'job_title' => $user->staffProfile?->job_title,
                'user_type' => $user->user_type?->value,
                'career' => $this->careerCodesForDisplay($user),
                'career_ids' => $this->careerIdsForForm($user),
                'can_be_advisor' => $user->teacherProfile?->can_be_advisor,
                'generation' => $user->studentProfile?->generation,
                'current_term' => $user->studentProfile?->current_term,
                'academic_status' => $user->studentProfile?->academic_status?->value,
                'status' => $user->status->value,
                'created_at' => (string) $user->created_at,
                'roles' => $user->roles->map(fn (Role $role) => [
                    'id' => $role->id,
                    'name' => $role->name,
                    'label' => $role->displayLabel(),
                ])->values()->all(),
            ]);

        return Inertia::render('panel/users/index', [
            'users' => $users,
            'filters' => [
                'name' => $name,
                'email' => $email,
                'career' => $careers,
                'role' => $roles,
                'status' => $statuses,
                'user_type' => $userType,
                'academic_status' => $academicStatuses,
                'date' => $date,
                'date_range' => $dateRange,
            ],
            'roles' => UserRoles::filterOptionsFor($authUser),
            'assignableRoles' => UserRoles::assignableOptionsFor($authUser),
            'rolePermissions' => $this->permissionsByAssignableRole($authUser),
            'careers' => Career::optionsByCode(),
            'careerOptions' => Career::formOptions(),
            'careerPolicy' => UserRoles::careerFormPolicyFor($authUser),
            'userTypes' => UserRoles::typeOptions(),
        ]);
    }

    public function store(StoreUserRequest $request, CreateUser $createUser): RedirectResponse
    {
        $validated = $request->validated();
        $roles = $validated['roles'] ?? [];
        $primaryRole = (string) ($roles[0] ?? $request->string('role')->toString());

        $result = $createUser->handle(
            $request->user(),
            $request->string('first_name')->toString(),
            $request->string('last_name')->toString(),
            $request->filled('second_last_name') ? $request->string('second_last_name')->toString() : null,
            $request->string('email')->toString(),
            $primaryRole,
            $request->input('career'),
            $request->string('user_type')->toString(),
            $validated,
        );

        return redirect()
            ->route('users.index')
            ->with('status', $createUser->flashMessage($result['link_status']));
    }

    public function show(
        Request $request,
        User $user,
        EnsureCanManageUser $ensureCanManageUser,
        UserShowPresenter $presenter,
    ): Response {
        $ensureCanManageUser->handle($request->user(), $user);

        $tab = $presenter->resolveTab($user, $request->string('tab')->toString() ?: null);
        $tabs = $presenter->tabsFor($user);

        $academicPeriodOptions = AcademicPeriod::query()
            ->ordered()
            ->get(['id', 'code', 'name'])
            ->map(fn (AcademicPeriod $period): array => [
                'id' => $period->id,
                'code' => $period->code,
                'name' => $period->name,
            ])
            ->values()
            ->all();

        $defaultAcademicPeriodId = AcademicPeriod::query()->current()->value('id')
            ?? AcademicPeriod::query()->orderByDesc('sequence')->value('id');

        $authUser = $request->user();

        return Inertia::render('panel/users/show', [
            'user' => $presenter->presentUser($user),
            'tabs' => $tabs,
            'activeTab' => $tab,
            'academicPeriodOptions' => $academicPeriodOptions,
            'defaultAcademicPeriodId' => $defaultAcademicPeriodId,
            'roles' => UserRoles::assignableOptionsFor($authUser),
            'careers' => Career::optionsByCode(),
            'careerOptions' => Career::formOptions(),
            'careerPolicy' => UserRoles::careerFormPolicyFor($authUser),
            'userTypes' => UserRoles::typeOptions(),
            'summary' => Inertia::defer(
                fn () => $presenter->presentSummaryExtras($user),
                'summary',
            ),
            'trajectory' => $tab === UserShowPresenter::TAB_TRAJECTORY
                ? $presenter->presentTrajectory($user)
                : Inertia::optional(fn () => $presenter->presentTrajectory($user)),
            'projects' => $tab === UserShowPresenter::TAB_PROJECTS
                ? $presenter->presentProjects($user)
                : Inertia::optional(fn () => $presenter->presentProjects($user)),
            'account' => $tab === UserShowPresenter::TAB_ACCOUNT
                ? $presenter->presentAccount($user)
                : Inertia::optional(fn () => $presenter->presentAccount($user)),
            'careerAssignments' => $tab === UserShowPresenter::TAB_CAREERS
                ? $presenter->presentCareerAssignments($user)
                : Inertia::optional(fn () => $presenter->presentCareerAssignments($user)),
            'advising' => $tab === UserShowPresenter::TAB_ADVISING
                ? $presenter->presentAdvising($user)
                : Inertia::optional(fn () => $presenter->presentAdvising($user)),
        ]);
    }

    public function search(
        Request $request,
        RepositoryPeriodGuard $periodGuard,
        ?Repository $repository = null,
    ): JsonResponse {
        $search = $request->string('query')->toString();
        $authUser = $request->user();
        $openTeam = $repository?->hasOpenTeam() === true;

        $roleFilter = $request->string('role')->toString();
        $roles = match (true) {
            $roleFilter === UserRoles::STUDENT => [UserRoles::STUDENT],
            $roleFilter === UserRoles::TEACHER => [UserRoles::TEACHER],
            default => [UserRoles::STUDENT, UserRoles::TEACHER],
        };

        $users = User::query()
            ->latest('id')
            ->when(
                ! $openTeam && UserRoles::isCareerScoped($authUser) && $authUser,
                function ($query) use ($authUser): void {
                    $managed = $authUser->managedCareerIds();
                    if ($managed->isNotEmpty()) {
                        $query->inCareers($managed->all());
                    }
                },
            )
            ->when($repository !== null, fn ($query) => $query
                ->eligibleForTeam(
                    $repository->teamCareerIds(),
                    $repository->project_period_id,
                    $periodGuard->teamTerm($repository),
                )
                ->whereDoesntHave('repositories', fn ($repositories) => $repositories->whereKey($repository->id)))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($inner) use ($search): void {
                    $inner->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('second_last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($repository === null, fn ($query) => $query->role($roles))
            ->with('roles:id,name')
            ->paginate(
                min(max($request->integer('per_page', 10), 1), 50),
                ['id', 'first_name', 'last_name', 'second_last_name', 'email'],
            )
            ->withQueryString();

        return response()->json($users);
    }

    public function update(
        UpdateUserRequest $request,
        User $user,
        UpdateUserProfile $updateUserProfile,
    ): RedirectResponse {
        $validated = $request->validated();

        $updateUserProfile->handle(
            $request->user(),
            $user,
            $request->string('first_name')->toString(),
            $request->string('last_name')->toString(),
            $request->string('email')->toString(),
            $request->input('career'),
            $validated,
        );

        return redirect()
            ->route('users.index')
            ->with('status', 'Usuario actualizado exitosamente.');
    }

    public function updateRole(
        ChangeUserRoleRequest $request,
        User $user,
        ChangeUserRole $changeUserRole,
    ): RedirectResponse {
        $changeUserRole->handle(
            $request->user(),
            $user,
            $request->string('role')->toString(),
        );

        return redirect()
            ->route('users.index')
            ->with('status', 'Rol actualizado exitosamente.');
    }

    public function toggleActive(
        User $user,
        ToggleUserActive $toggleUserActive,
    ): RedirectResponse {
        $result = $toggleUserActive->handle(request()->user(), $user);

        return redirect()
            ->route('users.index')
            ->with('status', $result['message']);
    }

    public function toggleCanBeAdvisor(
        User $user,
        ToggleUserCanBeAdvisor $toggleUserCanBeAdvisor,
    ): RedirectResponse {
        $result = $toggleUserCanBeAdvisor->handle(request()->user(), $user);

        return redirect()
            ->route('users.index')
            ->with('status', $result['message']);
    }

    public function sendPasswordLink(
        User $user,
        SendUserPasswordLink $sendUserPasswordLink,
    ): RedirectResponse {
        $result = $sendUserPasswordLink->handle(request()->user(), $user);

        return redirect()
            ->route('users.index')
            ->with('status', $result['message']);
    }

    public function destroy(
        User $user,
        EnsureCanManageUser $ensureCanManageUser,
    ): RedirectResponse {
        $ensureCanManageUser->handle(request()->user(), $user);

        $user->delete();

        return redirect()
            ->route('users.index')
            ->with('status', 'Usuario eliminado exitosamente.');
    }

    /**
     * @return array<string, list<array{name: string, description: string|null}>>
     */
    private function permissionsByAssignableRole(?User $authUser): array
    {
        $roleNames = UserRoles::assignableBy($authUser);

        if ($roleNames === []) {
            return [];
        }

        $roles = Role::query()
            ->whereIn('name', $roleNames)
            ->with('permissions:id,name,description')
            ->get(['id', 'name']);

        $map = [];

        foreach ($roles as $role) {
            $map[$role->name] = $role->permissions
                ->sortBy('name')
                ->values()
                ->map(fn (Permission $permission): array => [
                    'name' => $permission->name,
                    'description' => $permission->description,
                ])
                ->all();
        }

        return $map;
    }

    private function careerCodesForDisplay(User $user): ?string
    {
        if ($user->user_type === UserType::Workforce) {
            $codes = $user->activeCareerAssignments
                ->map(fn ($assignment) => $assignment->career?->code)
                ->filter()
                ->unique()
                ->values();

            return $codes->isEmpty() ? null : $codes->implode(', ');
        }

        return $user->careerCode();
    }

    /**
     * @return list<int>
     */
    private function careerIdsForForm(User $user): array
    {
        if ($user->user_type === UserType::Workforce) {
            return $user->activeCareerAssignments
                ->filter(fn ($assignment): bool => $assignment->position === CareerPosition::Teacher)
                ->pluck('career_id')
                ->map(fn ($id): int => (int) $id)
                ->unique()
                ->values()
                ->all();
        }

        if ($user->user_type === UserType::Academic) {
            $careerId = $user->studentProfile?->career_id;

            return $careerId !== null ? [(int) $careerId] : [];
        }

        return [];
    }
}
