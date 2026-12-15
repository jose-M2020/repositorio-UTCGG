<?php

namespace App\Services\Users\UserShow;

use App\Enums\AdvisorRole;
use App\Enums\ParticipantStatus;
use App\Enums\UserType;
use App\Models\AcademicPeriod;
use App\Models\CareerAssignment;
use App\Models\Repository;
use App\Models\RepositoryAdvisor;
use App\Models\Role;
use App\Models\StudentStageRecord;
use App\Models\StudentTermChange;
use App\Models\TeacherProfile;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

class UserShowPresenter
{
    public const TAB_SUMMARY = 'summary';

    public const TAB_TRAJECTORY = 'trajectory';

    public const TAB_PROJECTS = 'projects';

    public const TAB_ACCOUNT = 'account';

    public const TAB_CAREERS = 'careers';

    public const TAB_ADVISING = 'advising';

    /**
     * @return list<array{id: string, label: string}>
     */
    public function tabsFor(User $user): array
    {
        return match ($user->user_type) {
            UserType::Academic => [
                ['id' => self::TAB_SUMMARY, 'label' => 'Resumen'],
                ['id' => self::TAB_TRAJECTORY, 'label' => 'Trayectoria'],
                ['id' => self::TAB_PROJECTS, 'label' => 'Proyectos'],
                ['id' => self::TAB_ACCOUNT, 'label' => 'Cuenta'],
            ],
            UserType::Workforce => [
                ['id' => self::TAB_SUMMARY, 'label' => 'Resumen'],
                ['id' => self::TAB_CAREERS, 'label' => 'Carreras y cargos'],
                ['id' => self::TAB_ADVISING, 'label' => 'Asesorías'],
                ['id' => self::TAB_ACCOUNT, 'label' => 'Cuenta'],
            ],
            UserType::Staff => [
                ['id' => self::TAB_SUMMARY, 'label' => 'Resumen'],
                ['id' => self::TAB_ACCOUNT, 'label' => 'Cuenta'],
            ],
            default => [
                ['id' => self::TAB_SUMMARY, 'label' => 'Resumen'],
                ['id' => self::TAB_ACCOUNT, 'label' => 'Cuenta'],
            ],
        };
    }

    public function resolveTab(User $user, ?string $tab): string
    {
        $valid = collect($this->tabsFor($user))->pluck('id')->all();

        if ($tab !== null && in_array($tab, $valid, true)) {
            return $tab;
        }

        return self::TAB_SUMMARY;
    }

    /**
     * @return array<string, mixed>
     */
    public function presentUser(User $user): array
    {
        $user->loadMissing([
            'roles:id,name,label',
            'studentProfile.career:id,code,name',
            'studentProfile.curriculum:id,name',
            'studentProfile.educationLevel:id,code,name',
            'studentProfile.entryAcademicPeriod:id,code,name',
            'studentProfile.termAcademicPeriod:id,code,name',
            'studentProfile.statusSinceAcademicPeriod:id,code,name',
            'teacherProfile.primaryCareer:id,code,name',
            'staffProfile',
            'activeCareerAssignments.career:id,code,name',
        ]);

        if ($user->relationLoaded('studentProfile') && $user->studentProfile?->curriculum) {
            $user->studentProfile->curriculum->loadMissing('stages');
        }

        return [
            'id' => $user->id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'second_last_name' => $user->second_last_name,
            'email' => $user->email,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'phone' => $user->phone,
            'avatar_url' => $this->avatarUrl($user),
            'user_type' => $user->user_type?->value,
            'career' => $user->careerCode(),
            'career_name' => $user->careerName(),
            'status' => $user->status->value,
            'roles' => $user->roles
                ->map(fn (Role $role): array => [
                    'name' => $role->name,
                    'label' => $role->displayLabel(),
                ])
                ->values()
                ->all(),
            'created_at' => $user->created_at?->toDateTimeString(),
            'last_login_at' => $user->last_login_at?->toDateTimeString(),
            'must_change_password' => (bool) $user->must_change_password,
            'deleted_at' => $user->deleted_at?->toDateTimeString(),
            'student_profile' => $this->presentStudentProfile($user),
            'teacher_profile' => $this->presentTeacherProfile($user),
            'staff_profile' => $this->presentStaffProfile($user),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    public function presentSummaryExtras(User $user): ?array
    {
        if ($user->user_type !== UserType::Academic || $user->studentProfile === null) {
            return null;
        }

        $profile = $user->studentProfile;
        $timeline = app(StudentTimelineBuilder::class)->build($profile);
        $pace = app(StudentPaceCalculator::class)->calculate($profile);
        $alerts = app(StudentAlerts::class)->forUser($user);
        $currentActivity = $this->currentActivity($user);

        return [
            'timeline' => $timeline,
            'pace' => $pace,
            'alerts' => $alerts,
            'current_activity' => $currentActivity,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function presentTrajectory(User $user): array
    {
        $profile = $user->studentProfile;
        if ($profile === null) {
            return [
                'stages' => [],
                'plan_requirements' => [],
                'cycle_details' => null,
                'term_changes' => [],
            ];
        }

        $profile->loadMissing([
            'stageRecords.curriculumStage.educationLevel:id,code,name',
            'stageRecords.startedAcademicPeriod:id,code,name',
            'stageRecords.graduatedAcademicPeriod:id,code,name',
            'termChanges.academicPeriod:id,code,name',
            'termChanges.fromCurriculum:id,name',
            'termChanges.toCurriculum:id,name',
            'termChanges.changedByUser:id,first_name,last_name,second_last_name',
            'curriculum.requirements.projectType:id,name,code',
            'entryAcademicPeriod:id,code,name',
            'termAcademicPeriod:id,code,name',
            'statusSinceAcademicPeriod:id,code,name',
        ]);

        return [
            'stages' => $profile->stageRecords
                ->sortBy(fn (StudentStageRecord $record): int => $record->curriculumStage?->position ?? 0)
                ->values()
                ->map(fn (StudentStageRecord $record): array => [
                    'id' => $record->id,
                    'status' => $record->status->value,
                    'status_label' => $record->status->label(),
                    'degree_title' => $record->curriculumStage?->degree_title,
                    'education_level' => $record->curriculumStage?->educationLevel?->name,
                    'started_period' => $this->periodSummary($record->startedAcademicPeriod),
                    'graduated_period' => $this->periodSummary($record->graduatedAcademicPeriod),
                    'graduated_at' => $record->graduated_at?->toDateString(),
                    'titled_at' => $record->titled_at?->toDateString(),
                ])
                ->all(),
            'plan_requirements' => app(StudentPlanProgress::class)->build($profile),
            'cycle_details' => [
                'entry_period' => $this->periodSummary($profile->entryAcademicPeriod),
                'term_anchor' => $this->periodSummary($profile->termAcademicPeriod),
                'status_since' => $this->periodSummary($profile->statusSinceAcademicPeriod),
                'admission_date' => $profile->admission_date?->toDateString(),
                'graduation_date' => $profile->graduation_date?->toDateString(),
            ],
            'term_changes' => $profile->termChanges
                ->take(50)
                ->map(fn (StudentTermChange $change): array => [
                    'id' => $change->id,
                    'created_at' => $change->created_at?->toDateTimeString(),
                    'from_term' => $change->from_term,
                    'to_term' => $change->to_term,
                    'period' => $this->periodSummary($change->academicPeriod),
                    'reason' => $change->reason->value,
                    'reason_label' => $change->reason->label(),
                    'from_curriculum' => $change->fromCurriculum?->name,
                    'to_curriculum' => $change->toCurriculum?->name,
                    'note' => $change->note,
                    'changed_by' => $change->changedByUser?->fullName(),
                ])
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function presentProjects(User $user): array
    {
        $participations = $user->periodParticipations()
            ->with([
                'period.academicPeriod:id,code,name',
                'period.projectType:id,name,code',
                'curriculumRequirement.projectType:id,name,code',
            ])
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn ($participation): array => [
                'id' => $participation->id,
                'status' => $participation->status->value,
                'status_label' => $participation->status->label(),
                'term_number' => $participation->term_number,
                'override_reason' => $participation->override_reason,
                'outside_plan' => filled($participation->override_reason),
                'period' => $this->periodSummary($participation->period?->academicPeriod),
                'project_type' => $participation->period?->projectType?->name
                    ?? $participation->curriculumRequirement?->projectType?->name,
                'project_period_id' => $participation->project_period_id,
            ])
            ->values()
            ->all();

        $isAdmin = $user->hasRole('admin');
        $repositories = $isAdmin
            ? []
            : $user->repositories()
                ->with([
                    'projectType:id,name,code',
                    'academicPeriod:id,code,name',
                    'advisors' => fn ($query) => $query
                        ->whereNull('released_at')
                        ->where('role', AdvisorRole::Primary->value)
                        ->with('advisor:id,first_name,last_name,second_last_name'),
                ])
                ->orderByDesc('repositories.created_at')
                ->get(['repositories.id', 'title', 'slug', 'repositories.is_public', 'project_type_id', 'academic_period_id'])
                ->map(function (Repository $repo): array {
                    /** @var RepositoryAdvisor|null $primary */
                    $primary = $repo->advisors->first();

                    return [
                        'id' => $repo->id,
                        'title' => $repo->title,
                        'slug' => $repo->slug,
                        'is_public' => (bool) $repo->is_public,
                        'project_type' => $repo->projectType?->name,
                        'period' => $this->periodSummary($repo->academicPeriod),
                        'primary_advisor' => $primary?->advisor?->fullName(),
                    ];
                })
                ->values()
                ->all();

        return [
            'participations' => $participations,
            'repositories' => $repositories,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function presentAccount(User $user): array
    {
        $curp = $user->studentProfile?->curp;

        return [
            'curp_masked' => $this->maskCurp($curp),
            'has_curp' => filled($curp),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function presentCareerAssignments(User $user): array
    {
        return $user->careerAssignments()
            ->with('career:id,code,name')
            ->orderByDesc('starts_at')
            ->get()
            ->map(fn (CareerAssignment $assignment): array => [
                'id' => $assignment->id,
                'career_code' => $assignment->career?->code,
                'career_name' => $assignment->career?->name,
                'position' => $assignment->position->value,
                'position_label' => $assignment->position->label(),
                'starts_at' => $assignment->starts_at?->toDateString(),
                'ends_at' => $assignment->ends_at?->toDateString(),
                'is_active' => $assignment->ends_at === null || $assignment->ends_at->isFuture(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public function presentAdvising(User $user): array
    {
        $capacities = $user->advisorCapacities()
            ->with(['period.academicPeriod:id,code,name', 'period.projectType:id,name'])
            ->orderByDesc('id')
            ->limit(50)
            ->get()
            ->map(function ($capacity): array {
                $assigned = RepositoryAdvisor::query()
                    ->where('user_id', $capacity->user_id)
                    ->where('project_period_id', $capacity->project_period_id)
                    ->whereNull('released_at')
                    ->count();

                $max = (int) ($capacity->max_projects ?? 0);

                return [
                    'id' => $capacity->id,
                    'period' => $this->periodSummary($capacity->period?->academicPeriod),
                    'project_type' => $capacity->period?->projectType?->name,
                    'max_projects' => $max > 0 ? $max : null,
                    'assigned_count' => $assigned,
                    'is_available' => (bool) $capacity->is_available,
                    'notes' => $capacity->notes,
                    'saturation' => $max > 0 ? round($assigned / $max, 2) : null,
                ];
            })
            ->values()
            ->all();

        $assignments = $user->advisorAssignments()
            ->with([
                'repository:id,title,slug',
                'period.academicPeriod:id,code,name',
                'period.projectType:id,name',
            ])
            ->orderByDesc('assigned_at')
            ->limit(100)
            ->get()
            ->map(fn (RepositoryAdvisor $advisor): array => [
                'id' => $advisor->id,
                'role' => $advisor->role->value,
                'assigned_at' => $advisor->assigned_at?->toDateTimeString(),
                'released_at' => $advisor->released_at?->toDateTimeString(),
                'override_reason' => $advisor->override_reason,
                'repository' => $advisor->repository === null ? null : [
                    'id' => $advisor->repository->id,
                    'title' => $advisor->repository->title,
                    'slug' => $advisor->repository->slug,
                ],
                'period' => $this->periodSummary($advisor->period?->academicPeriod),
                'project_type' => $advisor->period?->projectType?->name,
            ])
            ->values()
            ->all();

        return [
            'capacities' => $capacities,
            'assignments' => $assignments,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function presentStudentProfile(User $user): ?array
    {
        if ($user->user_type !== UserType::Academic) {
            return null;
        }

        $profile = $user->studentProfile;
        if ($profile === null) {
            return null;
        }

        $totalTerms = $profile->curriculum?->total_terms;

        return [
            'student_number' => $profile->student_number,
            'generation' => $profile->generation,
            'current_term' => $profile->current_term,
            'total_terms' => $totalTerms > 0 ? $totalTerms : null,
            'academic_status' => $profile->academic_status->value,
            'academic_status_label' => $profile->academic_status->label(),
            'curriculum' => $profile->curriculum === null ? null : [
                'id' => $profile->curriculum->id,
                'name' => $profile->curriculum->name,
                'total_terms' => $totalTerms,
            ],
            'education_level' => $profile->educationLevel === null ? null : [
                'code' => $profile->educationLevel->code,
                'name' => $profile->educationLevel->name,
            ],
            'admission_year' => $profile->admission_year,
            'group' => $profile->group,
            'shift' => $profile->shift?->value,
            'shift_label' => $profile->shift?->label(),
            'admission_date' => $profile->admission_date?->toDateString(),
            'graduation_date' => $profile->graduation_date?->toDateString(),
            'entry_period' => $this->periodSummary($profile->entryAcademicPeriod),
            'term_anchor' => $this->periodSummary($profile->termAcademicPeriod),
            'status_since' => $this->periodSummary($profile->statusSinceAcademicPeriod),
            'career' => $profile->career === null ? null : [
                'code' => $profile->career->code,
                'name' => $profile->career->name,
            ],
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function presentTeacherProfile(User $user): ?array
    {
        if ($user->user_type !== UserType::Workforce) {
            return null;
        }

        /** @var TeacherProfile|null $profile */
        $profile = $user->teacherProfile;
        if ($profile === null) {
            return null;
        }

        return [
            'employee_number' => $profile->employee_number,
            'primary_career' => $profile->primaryCareer === null ? null : [
                'code' => $profile->primaryCareer->code,
                'name' => $profile->primaryCareer->name,
            ],
            'department' => $profile->department,
            'specialty' => $profile->specialty,
            'office' => $profile->office,
            'academic_degree' => $profile->academic_degree?->value,
            'academic_degree_label' => $profile->academic_degree?->label(),
            'contract_type' => $profile->contract_type?->value,
            'contract_type_label' => $profile->contract_type?->label(),
            'hired_at' => $profile->hired_at?->toDateString(),
            'public_bio' => $profile->public_bio,
            'research_lines' => $profile->research_lines ?? [],
            'orcid' => $profile->orcid,
            'can_be_advisor' => (bool) $profile->can_be_advisor,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function presentStaffProfile(User $user): ?array
    {
        if ($user->user_type !== UserType::Staff) {
            return null;
        }

        $profile = $user->staffProfile;
        if ($profile === null) {
            return null;
        }

        return [
            'employee_number' => $profile->employee_number,
            'job_title' => $profile->job_title,
            'department' => $profile->department,
            'office' => $profile->office,
            'hired_at' => $profile->hired_at?->toDateString(),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function currentActivity(User $user): ?array
    {
        $participation = $user->periodParticipations()
            ->with([
                'period.academicPeriod:id,code,name',
                'period.projectType:id,name',
            ])
            ->where('status', ParticipantStatus::Enrolled)
            ->latest('id')
            ->first();

        if ($participation === null) {
            return null;
        }

        $repo = $user->repositories()
            ->where('repositories.project_period_id', $participation->project_period_id)
            ->with([
                'advisors' => fn ($query) => $query
                    ->whereNull('released_at')
                    ->where('role', AdvisorRole::Primary->value)
                    ->with('advisor:id,first_name,last_name,second_last_name'),
            ])
            ->first(['repositories.id', 'title', 'slug', 'project_period_id']);

        $primary = $repo?->advisors->first();

        return [
            'participation_id' => $participation->id,
            'project_type' => $participation->period?->projectType?->name,
            'period' => $this->periodSummary($participation->period?->academicPeriod),
            'repository' => $repo === null ? null : [
                'title' => $repo->title,
                'slug' => $repo->slug,
            ],
            'primary_advisor' => $primary?->advisor?->fullName(),
            'outside_plan' => filled($participation->override_reason),
        ];
    }

    /**
     * @return array{id: int, code: string, name: string}|null
     */
    private function periodSummary(?AcademicPeriod $period): ?array
    {
        if ($period === null) {
            return null;
        }

        return [
            'id' => $period->id,
            'code' => $period->code,
            'name' => $period->name,
        ];
    }

    private function avatarUrl(User $user): ?string
    {
        if (! filled($user->avatar_path)) {
            return null;
        }

        return Storage::disk('public')->url($user->avatar_path);
    }

    private function maskCurp(?string $curp): ?string
    {
        if ($curp === null || $curp === '') {
            return null;
        }

        $length = mb_strlen($curp);
        if ($length <= 4) {
            return str_repeat('•', $length);
        }

        return str_repeat('•', $length - 4).mb_substr($curp, -4);
    }
}
