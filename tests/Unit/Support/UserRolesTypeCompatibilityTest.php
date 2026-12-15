<?php

namespace Tests\Unit\Support;

use App\Enums\UserType;
use App\Models\Role;
use App\Support\UserRoles;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class UserRolesTypeCompatibilityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PermissionsSeeder::class);
    }

    public function test_roles_for_type_reads_user_type_column(): void
    {
        $this->assertSame([UserRoles::STUDENT], UserRoles::rolesForType(UserType::Academic));
        $this->assertSame(
            [UserRoles::CAREER_DIRECTOR, UserRoles::TEACHER],
            UserRoles::rolesForType(UserType::Workforce),
        );
        $this->assertSame(
            [UserRoles::ADMIN, UserRoles::DIRECTOR],
            UserRoles::rolesForType(UserType::Staff),
        );
    }

    public function test_custom_academic_role_appears_in_academic_type_options(): void
    {
        Role::query()->create([
            'name' => 'student_guest',
            'label' => 'Alumno invitado',
            'guard_name' => 'web',
            'user_type' => UserType::Academic,
        ]);

        $this->assertContains('student_guest', UserRoles::rolesForType(UserType::Academic));
        $this->assertSame('Alumno invitado', Role::labelFor('student_guest'));
        $this->assertSame(UserType::Academic, UserRoles::userTypeForRole('student_guest'));
        $this->assertTrue(UserRoles::isCompatibleWithType('student_guest', UserType::Academic));
        $this->assertFalse(UserRoles::isCompatibleWithType('student_guest', UserType::Staff));
        $this->assertTrue(UserRoles::requiresCareer('student_guest'));
    }

    public function test_slug_from_label_and_unique_name(): void
    {
        $this->assertSame('alumno_invitado', UserRoles::slugFromLabel('Alumno invitado'));
        $this->assertSame('alumno', UserRoles::uniqueNameFromLabel('Alumno'));
        $this->assertSame('student_2', UserRoles::uniqueNameFromLabel('Student'));
    }

    #[DataProvider('roleToTypeProvider')]
    public function test_user_type_for_role(string $role, UserType $expected): void
    {
        $this->assertSame($expected, UserRoles::userTypeForRole($role));
    }

    /**
     * @return array<string, array{0: string, 1: UserType}>
     */
    public static function roleToTypeProvider(): array
    {
        return [
            'student' => [UserRoles::STUDENT, UserType::Academic],
            'teacher' => [UserRoles::TEACHER, UserType::Workforce],
            'career_director' => [UserRoles::CAREER_DIRECTOR, UserType::Workforce],
            'admin' => [UserRoles::ADMIN, UserType::Staff],
            'director' => [UserRoles::DIRECTOR, UserType::Staff],
        ];
    }

    public function test_type_options_include_compatible_roles(): void
    {
        $options = UserRoles::typeOptions();
        $byValue = collect($options)->keyBy('value');

        $this->assertSame('Académico', $byValue['academic']['label']);
        $this->assertCount(1, $byValue['academic']['roles']);
        $this->assertSame(UserRoles::STUDENT, $byValue['academic']['roles'][0]['value']);
        $this->assertSame('Alumno', $byValue['academic']['roles'][0]['label']);
        $this->assertCount(2, $byValue['workforce']['roles']);
        $this->assertCount(2, $byValue['staff']['roles']);
    }
}
