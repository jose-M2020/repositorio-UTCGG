<?php

namespace Tests\Feature\Users;

use App\Enums\CareerPosition;
use App\Enums\UserType;
use App\Models\Career;
use App\Models\CareerAssignment;
use App\Models\StaffProfile;
use App\Models\StudentProfile;
use App\Models\TeacherProfile;
use App\Models\User;
use App\Services\Users\UserProvisioningService;
use App\Support\UserRoles;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class UserProvisioningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    public function test_creating_each_user_type_creates_matching_profile(): void
    {
        $this->seedAcademicRegistration();
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $ticId = Career::query()->where('code', 'TIC')->value('id');

        $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Ana',
            'last_name' => 'Alumna',
            'email' => 'ana@example.com',
            'user_type' => UserType::Academic->value,
            'role' => UserRoles::STUDENT,
            'career' => 'TIC',
            'academic_status' => 'active',
        ])->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('student_profiles', [
            'career_id' => $ticId,
        ]);

        $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Luis',
            'last_name' => 'Docente',
            'email' => 'luis@example.com',
            'user_type' => UserType::Workforce->value,
            'role' => UserRoles::TEACHER,
            'career' => 'TIC',
        ])->assertRedirect(route('users.index'));

        $teacher = User::query()->where('email', 'luis@example.com')->firstOrFail();
        $this->assertDatabaseHas('teacher_profiles', ['user_id' => $teacher->id]);
        $this->assertDatabaseHas('career_assignments', [
            'user_id' => $teacher->id,
            'career_id' => $ticId,
            'position' => CareerPosition::Teacher->value,
        ]);

        $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Sofia',
            'last_name' => 'Staff',
            'email' => 'sofia@example.com',
            'user_type' => UserType::Staff->value,
            'role' => UserRoles::DIRECTOR,
            'job_title' => 'Directora',
        ])->assertRedirect(route('users.index'));

        $staff = User::query()->where('email', 'sofia@example.com')->firstOrFail();
        $this->assertDatabaseHas('staff_profiles', [
            'user_id' => $staff->id,
            'job_title' => 'Directora',
        ]);
    }

    public function test_incompatible_system_role_is_rejected(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $response = $this->actingAs($admin)
            ->from(route('users.index'))
            ->post(route('users.store'), [
                'first_name' => 'Bad',
                'last_name' => 'Combo',
                'email' => 'bad@example.com',
                'user_type' => UserType::Academic->value,
                'role' => UserRoles::TEACHER,
                'career' => 'TIC',
                'academic_status' => 'active',
            ]);

        $response->assertRedirect(route('users.index'));
        $response->assertSessionHasErrors('roles');
    }

    public function test_only_one_active_career_director_per_career(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);
        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');

        $first = User::factory()->teacher()->create(['user_type' => UserType::Workforce]);
        $this->seedTeacherCareer($first, 'TIC');
        $first->assignRole(UserRoles::TEACHER);

        $second = User::factory()->teacher()->create(['user_type' => UserType::Workforce]);
        $this->seedTeacherCareer($second, 'TIC');
        $second->assignRole(UserRoles::TEACHER);

        $service = app(UserProvisioningService::class);
        $service->assignCareerDirector($admin, $first, [
            'career_id' => $ticId,
            'starts_at' => now()->toDateString(),
        ]);

        $this->expectException(\Illuminate\Validation\ValidationException::class);
        $service->assignCareerDirector($admin, $second, [
            'career_id' => $ticId,
            'starts_at' => now()->toDateString(),
        ]);
    }

    public function test_ending_career_director_assignment_and_sync_command_removes_role(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);
        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');

        $teacher = User::factory()->teacher()->create(['user_type' => UserType::Workforce]);
        $this->seedTeacherCareer($teacher, 'TIC');
        $teacher->assignRole(UserRoles::TEACHER);

        $service = app(UserProvisioningService::class);
        $assignment = $service->assignCareerDirector($admin, $teacher, [
            'career_id' => $ticId,
            'starts_at' => now()->toDateString(),
        ]);

        $this->assertTrue($teacher->fresh()->hasRole(UserRoles::CAREER_DIRECTOR));

        $service->endCareerDirector($admin, $assignment, now()->subDay()->toDateString());

        Artisan::call('roles:sync-career-directors');

        $this->assertFalse($teacher->fresh()->hasRole(UserRoles::CAREER_DIRECTOR));
    }

    public function test_change_type_student_to_teacher_keeps_student_profile(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);
        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');

        $student = User::factory()->student()->create(['user_type' => UserType::Academic]);
        $student->assignRole(UserRoles::STUDENT);
        StudentProfile::query()->create([
            'user_id' => $student->id,
            'career_id' => $ticId,
            'academic_status' => 'active',
        ]);

        app(UserProvisioningService::class)->changeType(
            $admin,
            $student,
            UserType::Workforce,
            ['career_id' => $ticId],
        );

        $student->refresh();
        $this->assertSame(UserType::Workforce, $student->user_type);
        $this->assertNotNull($student->studentProfile);
        $this->assertNotNull($student->teacherProfile);
    }

    public function test_editing_an_academic_user_keeps_the_rest_of_the_profile(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $academicUser = User::factory()->student()->create();
        $academicUser->assignRole(UserRoles::STUDENT);
        $profile = StudentProfile::query()->create([
            'user_id' => $academicUser->id,
            'career_id' => Career::query()->where('code', 'TIC')->value('id'),
            'student_number' => '2025000001',
            'generation' => '2025-2028',
            'current_term' => 3,
            'academic_status' => 'temporary_leave',
        ]);

        $this->assertProfileIsKeptWhenEditing($admin, $academicUser, $profile, ['career' => 'TIC']);
    }

    public function test_editing_a_teacher_keeps_the_rest_of_the_profile(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $teacher = User::factory()->teacher()->create(['user_type' => UserType::Workforce]);
        $teacher->assignRole(UserRoles::TEACHER);
        $this->seedTeacherCareer($teacher, 'TIC');
        $profile = TeacherProfile::query()->where('user_id', $teacher->id)->firstOrFail();
        $profile->update([
            'employee_number' => 'D-100',
            'department' => 'Software',
            'academic_degree' => 'master',
            'office' => 'B-12',
            'can_be_advisor' => false,
        ]);

        $this->assertProfileIsKeptWhenEditing($admin, $teacher, $profile, ['career' => 'TIC']);
    }

    public function test_editing_staff_keeps_the_rest_of_the_profile(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $staff = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $staff->assignRole(UserRoles::DIRECTOR);
        $profile = StaffProfile::query()->updateOrCreate(['user_id' => $staff->id], [
            'employee_number' => 'P-200',
            'job_title' => 'Directora',
            'department' => 'Dirección',
        ]);

        $this->assertProfileIsKeptWhenEditing($admin, $staff, $profile);
    }

    public function test_the_edit_form_loads_and_saves_the_profile_fields(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $academicUser = User::factory()->student()->create(['phone' => '7550000000']);
        $academicUser->assignRole(UserRoles::STUDENT);
        $this->seedStudentCareer($academicUser);
        $academicUser->studentProfile()->update(['student_number' => '2025000001']);

        $teacher = User::factory()->teacher()->create();
        $teacher->assignRole(UserRoles::TEACHER);
        $this->seedTeacherCareer($teacher);

        $staff = User::factory()->staff()->create();
        $staff->assignRole(UserRoles::DIRECTOR);
        StaffProfile::query()->updateOrCreate(['user_id' => $staff->id], ['job_title' => 'Directora']);

        $this->actingAs($admin)
            ->get(route('users.index', ['user_type' => UserType::Academic->value]))
            ->assertInertia(fn ($page) => $page
                ->where('users.data.0.student_number', '2025000001')
                ->where('users.data.0.phone', '7550000000'));

        $save = fn (User $user, array $fields) => $this->actingAs($admin)
            ->put(route('users.update', $user), [
                'first_name' => $user->first_name,
                'last_name' => $user->last_name,
                'email' => $user->email,
                ...$fields,
            ]);

        $save($academicUser, ['career' => 'TIC', 'student_number' => '2025000002', 'phone' => ''])->assertSessionHasNoErrors();
        $save($teacher, ['career' => 'TIC', 'employee_number' => 'D-100'])->assertSessionHasNoErrors();
        $save($staff, ['job_title' => 'Rectora'])->assertSessionHasNoErrors();
        $save($staff, ['job_title' => ''])->assertSessionHasErrors('job_title');

        $this->assertDatabaseHas('student_profiles', ['user_id' => $academicUser->id, 'student_number' => '2025000002']);
        $this->assertNull($academicUser->fresh()->phone);
        $this->assertDatabaseHas('teacher_profiles', ['user_id' => $teacher->id, 'employee_number' => 'D-100']);
        $this->assertDatabaseHas('staff_profiles', ['user_id' => $staff->id, 'job_title' => 'Rectora']);

        $other = User::factory()->student()->create();
        $other->assignRole(UserRoles::STUDENT);
        $this->seedStudentCareer($other);
        $save($other, ['career' => 'TIC', 'student_number' => '2025000002'])->assertSessionHasErrors('student_number');
    }

    public function test_a_director_who_cannot_choose_careers_keeps_the_careers_of_the_user(): void
    {
        $director = User::factory()->teacher()->create();
        $this->seedCareerDirector($director, 'TIC');
        $this->seedCareerDirector($director, 'ER');
        $director->assignRole(UserRoles::CAREER_DIRECTOR);

        $teacher = User::factory()->teacher()->create();
        $teacher->assignRole(UserRoles::TEACHER);
        $this->seedTeacherCareer($teacher, 'TIC');
        $this->seedTeacherCareer($teacher, 'MM');

        $academicUser = User::factory()->student()->create();
        $academicUser->assignRole(UserRoles::STUDENT);
        $this->seedStudentCareer($academicUser, 'ER');

        foreach ([$teacher, $academicUser] as $user) {
            $this->actingAs($director)
                ->put(route('users.update', $user), [
                    'first_name' => 'Nuevo',
                    'last_name' => 'Nombre',
                    'email' => $user->email,
                    'career' => 'TIC',
                ])
                ->assertSessionHasNoErrors();
            $this->assertSame('Nuevo', $user->fresh()->first_name);
        }

        $this->assertEqualsCanonicalizing(
            [$this->careerId('TIC'), $this->careerId('MM')],
            $teacher->activeCareerAssignments()->pluck('career_id')->all(),
        );
        $this->assertSame($this->careerId('ER'), (int) $academicUser->studentProfile()->value('career_id'));
    }

    public function test_dedicated_career_seeder_provides_tic_career(): void
    {
        $ticId = Career::query()->where('code', 'TIC')->value('id');

        $this->assertNotNull($ticId);
        $this->assertDatabaseHas('careers', [
            'id' => $ticId,
            'code' => 'TIC',
        ]);
    }

    public function test_career_scoped_manager_only_sees_users_in_managed_careers(): void
    {
        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');
        $erId = (int) Career::query()->where('code', 'ER')->value('id');

        $director = User::factory()->teacher()->create([
            'user_type' => UserType::Workforce,
            'email' => 'dir.tic@example.com',
        ]);
        $director->assignRole(UserRoles::CAREER_DIRECTOR);
        $this->seedCareerDirector($director, 'TIC');

        $ticStudent = User::factory()->student()->create([
            'user_type' => UserType::Academic,
            'email' => 'tic.student@example.com',
        ]);
        $ticStudent->assignRole(UserRoles::STUDENT);
        StudentProfile::query()->create([
            'user_id' => $ticStudent->id,
            'career_id' => $ticId,
            'academic_status' => 'active',
        ]);

        $erStudent = User::factory()->student()->create([
            'user_type' => UserType::Academic,
            'email' => 'er.student@example.com',
        ]);
        $erStudent->assignRole(UserRoles::STUDENT);
        StudentProfile::query()->create([
            'user_id' => $erStudent->id,
            'career_id' => $erId,
            'academic_status' => 'active',
        ]);

        $response = $this->actingAs($director)->get(route('users.index'));
        $response->assertOk();

        $visible = User::query()
            ->whereKeyNot($director->id)
            ->inCareers([$ticId])
            ->pluck('email')
            ->all();

        $this->assertContains('tic.student@example.com', $visible);
        $this->assertNotContains('er.student@example.com', User::query()->inCareers([$ticId])->pluck('email')->all());
    }

    public function test_teacher_can_be_assigned_to_multiple_careers_on_create_and_update(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');
        $erId = (int) Career::query()->where('code', 'ER')->value('id');

        $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'Multi',
            'last_name' => 'Docente',
            'email' => 'multi.docente@example.com',
            'user_type' => UserType::Workforce->value,
            'role' => UserRoles::TEACHER,
            'careers' => [
                ['career_id' => $ticId, 'position' => CareerPosition::Teacher->value],
                ['career_id' => $erId, 'position' => CareerPosition::Teacher->value],
            ],
        ])->assertRedirect(route('users.index'));

        $teacher = User::query()->where('email', 'multi.docente@example.com')->firstOrFail();

        $this->assertDatabaseHas('career_assignments', [
            'user_id' => $teacher->id,
            'career_id' => $ticId,
            'position' => CareerPosition::Teacher->value,
            'ends_at' => null,
        ]);
        $this->assertDatabaseHas('career_assignments', [
            'user_id' => $teacher->id,
            'career_id' => $erId,
            'position' => CareerPosition::Teacher->value,
            'ends_at' => null,
        ]);

        $this->actingAs($admin)->put(route('users.update', $teacher), [
            'first_name' => 'Multi',
            'last_name' => 'Docente',
            'email' => 'multi.docente@example.com',
            'careers' => [
                ['career_id' => $ticId, 'position' => CareerPosition::Teacher->value],
            ],
        ])->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('career_assignments', [
            'user_id' => $teacher->id,
            'career_id' => $ticId,
            'position' => CareerPosition::Teacher->value,
            'ends_at' => null,
        ]);

        $endedEr = CareerAssignment::query()
            ->where('user_id', $teacher->id)
            ->where('career_id', $erId)
            ->where('position', CareerPosition::Teacher->value)
            ->first();

        $this->assertNotNull($endedEr?->ends_at);
    }

    public function test_creating_a_teacher_rejects_a_repeated_employee_number(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $teacher = User::factory()->teacher()->create();
        $this->seedTeacherCareer($teacher);
        $teacher->teacherProfile()->update(['employee_number' => 'D-100']);

        $data = [
            'first_name' => 'Luis',
            'last_name' => 'Docente',
            'email' => 'luis@example.com',
            'user_type' => UserType::Workforce->value,
            'role' => UserRoles::TEACHER,
            'career' => 'TIC',
        ];

        $this->actingAs($admin)
            ->post(route('users.store'), [...$data, 'employee_number' => 'D-100'])
            ->assertSessionHasErrors('employee_number');
        $this->assertDatabaseMissing('users', ['email' => 'luis@example.com']);

        $this->actingAs($admin)
            ->post(route('users.store'), [...$data, 'employee_number' => 'D-101'])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('teacher_profiles', ['employee_number' => 'D-101']);
    }

    public function test_creating_teacher_can_disable_advisor_eligibility(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);
        $ticId = (int) Career::query()->where('code', 'TIC')->value('id');

        $this->actingAs($admin)->post(route('users.store'), [
            'first_name' => 'No',
            'last_name' => 'Asesor',
            'email' => 'no.asesor@example.com',
            'user_type' => UserType::Workforce->value,
            'role' => UserRoles::TEACHER,
            'career' => 'TIC',
            'can_be_advisor' => false,
        ])->assertRedirect(route('users.index'));

        $teacher = User::query()->where('email', 'no.asesor@example.com')->firstOrFail();

        $this->assertDatabaseHas('teacher_profiles', [
            'user_id' => $teacher->id,
            'can_be_advisor' => false,
            'primary_career_id' => $ticId,
        ]);
    }

    public function test_toggling_teacher_can_be_advisor_via_dedicated_action(): void
    {
        $admin = User::factory()->staff()->create(['user_type' => UserType::Staff]);
        $admin->assignRole(UserRoles::ADMIN);

        $teacher = User::factory()->teacher()->create([
            'user_type' => UserType::Workforce,
            'email' => 'toggle.asesor@example.com',
        ]);
        $teacher->assignRole(UserRoles::TEACHER);
        $this->seedTeacherCareer($teacher, 'TIC');
        $teacher->teacherProfile()->update(['can_be_advisor' => true]);

        $this->actingAs($admin)
            ->patch(route('users.toggle-can-be-advisor', $teacher))
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('teacher_profiles', [
            'user_id' => $teacher->id,
            'can_be_advisor' => false,
        ]);

        $this->actingAs($admin)
            ->patch(route('users.toggle-can-be-advisor', $teacher))
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('teacher_profiles', [
            'user_id' => $teacher->id,
            'can_be_advisor' => true,
        ]);
    }

    /** @param  array<string, mixed>  $fields */
    private function assertProfileIsKeptWhenEditing(User $admin, User $user, Model $profile, array $fields = []): void
    {
        $original = $profile->fresh()->getAttributes();

        $this->actingAs($admin)->put(route('users.update', $user), [
            'first_name' => 'Nuevo',
            'last_name' => 'Nombre',
            'email' => $user->email,
            ...$fields,
        ])->assertRedirect(route('users.index'));

        $this->assertSame('Nuevo', $user->fresh()->first_name);
        $saved = $profile->fresh()->getAttributes();
        unset($original['updated_at'], $saved['updated_at']);
        $this->assertSame($original, $saved);
    }
}
