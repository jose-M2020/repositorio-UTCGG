<?php

namespace Database\Seeders\Demo\Projects;

use App\Enums\AcademicStatus;
use App\Enums\CatalogReviewStatus;
use App\Enums\ParticipantStatus;
use App\Enums\ProjectPeriodStatus;
use App\Enums\StudentTermChangeReason;
use App\Models\AcademicPeriod;
use App\Models\BusinessAdvisorAffiliation;
use App\Models\ProjectPeriod;
use App\Models\Repository;
use App\Models\RepositoryCareer;
use App\Models\User;
use App\Services\Advisors\AdvisorAssignmentService;
use App\Services\Advisors\EligibleAdvisorsQuery;
use App\Services\BusinessAdvisors\AttachBusinessAdvisor;
use App\Services\BusinessAdvisors\SendAdvisorConfirmation;
use App\Services\Repositories\RepositoryCreator;
use App\Services\Repositories\RepositoryMemberCareerGuard;
use App\Services\Repositories\RepositoryPeriodGuard;
use Database\Seeders\Concerns\ResolvesDemoCatalog;
use Database\Seeders\Demo\Support\DemoBusinessAdvisorState;
use Database\Seeders\Demo\Support\DemoProfileDefinition;
use Database\Seeders\Demo\Support\DemoProfiles;
use Database\Seeders\Demo\Support\DemoProjectSlot;
use Database\Seeders\Demo\Support\DemoRepositoryAuthor;
use Database\Seeders\Demo\Support\DemoRepositoryDefinition;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Dev-only repositories built from the profile's DemoRepositoryDefinition
 * list, through the same services the panel uses: creating, adding team
 * members, assigning academic advisors and attaching business advisors.
 * A broken business rule makes the seed fail instead of saving bad data.
 * Needs a fresh database (`migrate:fresh --seed`); existing demo slugs are skipped.
 */
class RepositoriesDemoSeeder extends Seeder
{
    use ResolvesDemoCatalog;

    private const ASSETS = __DIR__.'/../Assets';

    private const FILE_NAMES = ['Reporte final.pdf', 'Manual de usuario.pdf', 'Presentación.pdf', 'Anexos.pdf'];

    private int $affiliationCursor = 0;

    public function __construct(
        private readonly RepositoryCreator $creator,
        private readonly RepositoryPeriodGuard $periodGuard,
        private readonly RepositoryMemberCareerGuard $careerGuard,
        private readonly EligibleAdvisorsQuery $eligibleAdvisors,
        private readonly AdvisorAssignmentService $advisorAssignments,
        private readonly AttachBusinessAdvisor $attachBusinessAdvisor,
        private readonly SendAdvisorConfirmation $advisorConfirmation,
    ) {}

    public function run(?DemoProfileDefinition $profile = null): void
    {
        $profile ??= DemoProfiles::resolve();
        $current = $this->currentOrLatestPeriod();

        if ($current === null) {
            $this->command?->warn('RepositoriesDemoSeeder skipped: no academic period.');

            return;
        }

        // Confirmation emails are "sent" like in the panel, but never leave the machine.
        Mail::fake();

        $previous = ProjectPeriodDemoSeeder::previousOf($current);

        foreach ($profile->repositories as $position => $definition) {
            $careerCodes = $definition->careers === null
                ? $profile->careerCodes()
                : array_map(fn ($code): string => $code->value, $definition->careers);
            $academicPeriodId = $definition->closedPeriod ? $previous?->id : $current->id;

            foreach ($this->careerIdsByCodes($careerCodes) as $careerCode => $careerId) {
                for ($index = 1; $index <= $definition->count; $index++) {
                    $created = $this->createRepository(
                        $definition,
                        "{$position}|{$definition->slot->value}|{$careerCode}|{$index}",
                        $careerCode,
                        $careerId,
                        $academicPeriodId,
                    );

                    if (! $created) {
                        break;
                    }
                }
            }
        }

        $this->closeHistoricPeriods($current);
    }

    /**
     * @return bool False when there aren't enough free academic users left.
     */
    private function createRepository(
        DemoRepositoryDefinition $definition,
        string $seedKey,
        string $careerCode,
        int $careerId,
        ?int $academicPeriodId,
    ): bool {
        $content = Repository::factory()->demo($seedKey)->make()->only(['title', 'slug', 'description', 'keywords']);

        if (Repository::query()->where('slug', $content['slug'])->exists()) {
            return true;
        }

        $slot = $definition->slot;
        $period = $slot->hasPeriod() ? $this->periodFor($slot, $academicPeriodId) : null;

        if ($slot->hasPeriod() && $period === null) {
            $this->command?->warn("No project period for {$slot->value}; skipped.");

            return false;
        }

        $team = $definition->withLead
            ? $this->freeAcademicUsers($careerId, $period, $slot->term(), $definition->teamSize)
            : [];

        if (count($team) < ($definition->withLead ? $definition->teamSize : 0)) {
            $this->command?->warn("Not enough free academic users for {$slot->value} ({$careerCode}); add more in DemoProfiles.");

            return false;
        }

        $lead = $team[0] ?? null;
        $actor = $definition->author === DemoRepositoryAuthor::Lead ? $lead : $this->teacherFor($careerCode);

        $repository = $this->creator->create(
            $actor,
            $content,
            $period !== null
                ? ['project_period_id' => $period->id, 'lead_user_id' => $lead?->id]
                : ['project_type' => $slot->projectTypeCode(), 'lead_user_id' => $lead?->id, 'career' => $lead === null ? $careerCode : null],
            array_map(fn (User $user): int => $user->id, array_slice($team, 1)),
        );

        if ($definition->additionalCareer !== null) {
            $this->addInterdisciplinaryMember($repository, $definition->additionalCareer->value, $period, $slot->term());
        }

        if ($definition->academicAdvisor) {
            $this->assignAcademicAdvisor($repository);
        }

        if ($definition->businessAdvisor !== DemoBusinessAdvisorState::None) {
            $this->attachBusinessAdvisor($repository, $actor, $definition->businessAdvisor);
        }

        $this->storeUploads($repository, $careerCode, $definition);

        if ($definition->public) {
            $repository->update(['is_public' => true]);
        }

        return true;
    }

    private function periodFor(DemoProjectSlot $slot, ?int $academicPeriodId): ?ProjectPeriod
    {
        if ($academicPeriodId === null) {
            return null;
        }

        return ProjectPeriod::query()
            ->where('academic_period_id', $academicPeriodId)
            ->where('project_type_id', $this->projectTypeId($slot->projectTypeCode()))
            ->where('status', ProjectPeriodStatus::Open->value)
            ->first();
    }

    /**
     * Active academic users of the career on $term with no project in $period (enrolled
     * in it), or with no project at all when there is no period.
     * The fixed alumno@example.com goes first so it leads the first project.
     *
     * @return list<User>
     */
    private function freeAcademicUsers(
        int $careerId,
        ?ProjectPeriod $period,
        ?int $term,
        int $limit,
        ?string $exceptGeneration = null,
    ): array {
        return User::query()
            ->academicUsers()
            ->whereHas('studentProfile', fn ($query) => $query
                ->where('career_id', $careerId)
                ->where('academic_status', AcademicStatus::Active->value)
                ->when($term !== null, fn ($profiles) => $profiles->where('current_term', $term))
                ->when($exceptGeneration !== null, fn ($profiles) => $profiles->where('generation', '!=', $exceptGeneration)))
            ->when(
                $period !== null,
                fn ($query) => $query
                    ->whereHas('periodParticipations', fn ($participations) => $participations
                        ->where('project_period_id', $period->id)
                        ->where('status', ParticipantStatus::Enrolled->value))
                    ->whereDoesntHave('repositories', fn ($repositories) => $repositories
                        ->where('project_period_id', $period->id)),
                fn ($query) => $query
                    ->whereDoesntHave('repositories')
                    ->whereDoesntHave('periodParticipations'),
            )
            ->orderByRaw('case when email = ? then 0 else 1 end', ['alumno@example.com'])
            ->orderBy('id')
            ->limit($limit)
            ->get()
            ->all();
    }

    private function teacherFor(string $careerCode): User
    {
        $email = $careerCode === 'TIC'
            ? 'docente@example.com'
            : 'docente.'.strtolower($careerCode).'@example.com';

        return User::query()->where('email', $email)->firstOrFail();
    }

    /**
     * Same steps as the panel: add the career in Carreras adicionales, then
     * add the member from Equipo (REP-R18). A Proyecto Especial doesn't need the
     * career, and takes someone of another generation (REP-R31).
     */
    private function addInterdisciplinaryMember(Repository $repository, string $careerCode, ?ProjectPeriod $period, ?int $term): void
    {
        $careerId = $this->careerIdByCode($careerCode);
        $openTeam = $repository->hasOpenTeam();
        $member = $careerId === null ? null : ($this->freeAcademicUsers(
            $careerId,
            $period,
            $term,
            1,
            $openTeam ? $repository->generation : null,
        )[0] ?? null);

        if ($member === null) {
            $this->command?->warn("No free {$careerCode} academic user for an interdisciplinary team; skipped.");

            return;
        }

        if (! $openTeam) {
            RepositoryCareer::query()->firstOrCreate([
                'repository_id' => $repository->id,
                'career_id' => $careerId,
            ]);
        }

        DB::transaction(function () use ($repository, $member): void {
            $repository->unsetRelation('additionalCareers');
            $this->careerGuard->assertEligibleMembers($repository, [$member->id]);

            if ($repository->project_period_id !== null) {
                $this->periodGuard->assertAvailable(
                    (int) $repository->project_period_id,
                    [$member->id],
                    'user_ids',
                    $this->periodGuard->teamTerm($repository),
                );
            }

            $repository->users()->syncWithoutDetaching([$member->id]);
        });
    }

    /**
     * Picks the least loaded eligible advisor, like the automatic distribution.
     */
    private function assignAcademicAdvisor(Repository $repository): void
    {
        $advisor = $this->eligibleAdvisors->forRepository($repository)->first()['user'] ?? null;

        if ($advisor === null) {
            $this->command?->warn("No eligible academic advisor with capacity for {$repository->slug}; skipped.");

            return;
        }

        $director = User::query()->where('email', 'director@example.com')->firstOrFail();
        $this->advisorAssignments->assign($repository, $advisor, $director);
    }

    private function attachBusinessAdvisor(Repository $repository, User $actor, DemoBusinessAdvisorState $state): void
    {
        $affiliations = BusinessAdvisorAffiliation::query()
            ->when($state === DemoBusinessAdvisorState::Confirmed, fn ($query) => $query->where('status', CatalogReviewStatus::Verified->value))
            ->orderBy('id')
            ->pluck('id');

        if ($affiliations->isEmpty()) {
            $this->command?->warn('No business advisor catalog; run BusinessAdvisorScenariosSeeder first.');

            return;
        }

        $assignment = $this->attachBusinessAdvisor->handle($repository, $actor, [
            'existing_affiliation_id' => $affiliations[$this->affiliationCursor++ % $affiliations->count()],
            'send_confirmation' => $state === DemoBusinessAdvisorState::Pending,
        ]);

        if ($state === DemoBusinessAdvisorState::Confirmed) {
            $this->advisorConfirmation->confirmByAcademicAdvisor($assignment);
        }

        if ($state === DemoBusinessAdvisorState::Expired) {
            // Sent 15 days ago: the 14-day link has expired and today's email limit is untouched.
            Carbon::setTestNow(now()->subDays(15));
            $this->advisorConfirmation->send($assignment);
            Carbon::setTestNow();
        }
    }

    /**
     * Writes real files where FileController would, so previews and downloads work.
     */
    private function storeUploads(Repository $repository, string $careerCode, DemoRepositoryDefinition $definition): void
    {
        $basePath = "files/{$careerCode}/".date('Y')."/repository-{$repository->id}";

        if ($definition->cover) {
            $path = "{$basePath}/images/".Str::uuid().'.png';
            Storage::put($path, file_get_contents(self::ASSETS.'/cover-'.($repository->id % 3 + 1).'.png'));
            $repository->update(['images' => json_encode([$path])]);
        }

        $files = [
            ...array_fill(0, $definition->publicFiles, true),
            ...array_fill(0, $definition->privateFiles, false),
        ];

        foreach ($files as $index => $isPublic) {
            $path = "{$basePath}/files/".Str::uuid().'.pdf';
            Storage::put($path, file_get_contents(self::ASSETS.'/document.pdf'));

            $repository->files()->create([
                'original_name' => self::FILE_NAMES[$index % count(self::FILE_NAMES)],
                'file_type' => 'pdf',
                'file_path' => $path,
                'is_public' => $isPublic,
            ]);
        }
    }

    /**
     * Previous academic periods end closed, as the daily sync would leave them
     * (PER-R12), and their participants move to the next term, as in a cohort
     * advance, so their history stays on the plan's term.
     */
    private function closeHistoricPeriods(AcademicPeriod $current): void
    {
        $historic = ProjectPeriod::query()
            ->where('academic_period_id', '!=', $current->id)
            ->where('status', ProjectPeriodStatus::Open->value)
            ->get();

        $director = User::query()->where('email', 'director@example.com')->first();

        foreach ($historic as $period) {
            $period->update(['status' => ProjectPeriodStatus::Closed->value]);

            User::query()
                ->whereHas('periodParticipations', fn ($participations) => $participations
                    ->where('project_period_id', $period->id))
                ->with('studentProfile')
                ->get()
                ->each(function (User $user) use ($current, $director): void {
                    $profile = $user->studentProfile;

                    if ($profile === null || $profile->current_term === null) {
                        return;
                    }

                    $this->lifecycle()->advanceTerm(
                        $profile,
                        (int) $profile->current_term + 1,
                        $current,
                        StudentTermChangeReason::CohortAdvance,
                        $director,
                    );
                });
        }
    }
}
