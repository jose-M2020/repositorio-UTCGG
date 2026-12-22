<?php

namespace Tests\Feature\Files;

use App\Http\Controllers\FileController;
use App\Http\Controllers\RepositoryController;
use App\Models\File;
use App\Models\Repository;
use App\Models\User;
use App\Support\Permissions;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FileManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
        Storage::fake();
    }

    public function test_member_can_upload_files_to_repository(): void
    {
        $user = User::factory()->teacher()->create();
        $this->seedTeacherCareer($user, 'TIC');
        $user->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($user->id);

        $response = $this->actingAs($user)->post(
            route('files.store', $repo),
            [
                'files' => [
                    UploadedFile::fake()->create('documento.pdf', 100, 'application/pdf'),
                ],
            ],
        );

        $response->assertRedirect(route('repositories.account.show', [
            'repository' => $repo,
            'tab' => 'files',
        ]));
        $this->assertDatabaseHas('files', [
            'repository_id' => $repo->id,
            'original_name' => 'documento.pdf',
        ]);

        $file = File::query()->where('repository_id', $repo->id)->first();
        $this->assertNotNull($file);
        Storage::assertExists($file->file_path);
    }

    public function test_member_can_upload_images_without_documents(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');

        $repo = Repository::factory()->create(['images' => null]);
        $repo->users()->attach($user->id);

        $this->actingAs($user)
            ->post(route('files.store', $repo), [
                'images' => [UploadedFile::fake()->image('portada.png', 1200, 675)],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('repositories.account.show', [
                'repository' => $repo,
                'tab' => 'files',
            ]));

        $images = json_decode($repo->fresh()->images ?? '[]', true);
        $this->assertCount(1, $images);
        Storage::assertExists($images[0]);
        $this->assertDatabaseCount('files', 0);
    }

    public function test_upload_requires_a_document_or_an_image(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($user->id);

        $this->actingAs($user)
            ->post(route('files.store', $repo), [])
            ->assertSessionHasErrors(['files', 'images']);
    }

    public function test_cover_images_are_capped_at_five_per_repository(): void
    {
        [$user, $repo] = $this->memberWithRepository(['images' => json_encode(['a.png', 'b.png', 'c.png', 'd.png'])]);

        $this->actingAs($user)
            ->post(route('files.store', $repo), [
                'images' => [
                    UploadedFile::fake()->image('uno.png', 1200, 675),
                    UploadedFile::fake()->image('dos.png', 1200, 675),
                ],
            ])
            ->assertSessionHasErrors('images');

        $this->assertCount(4, $repo->fresh()->imagePaths());
    }

    public function test_cover_images_must_meet_format_and_dimensions(): void
    {
        [$user, $repo] = $this->memberWithRepository();

        $this->actingAs($user)
            ->post(route('files.store', $repo), [
                'images' => [
                    UploadedFile::fake()->image('chica.png', 400, 300),
                    UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
                ],
            ])
            ->assertSessionHasErrors(['images.0', 'images.1']);
    }

    public function test_private_repository_without_cover_cannot_go_public(): void
    {
        [$user, $repo] = $this->memberWithRepository(['is_public' => false]);
        $user->givePermissionTo(Permissions::REPOSITORIES_EDIT);

        $this->actingAs($user)
            ->patch(action([RepositoryController::class, 'updateVisibility'], $repo), ['visibility' => 'public'])
            ->assertSessionHasErrors('visibility');

        $this->assertFalse($repo->fresh()->is_public);

        $repo->update(['images' => json_encode(['portada.png'])]);

        $this->actingAs($user)
            ->patch(action([RepositoryController::class, 'updateVisibility'], $repo), ['visibility' => 'public'])
            ->assertSessionHasNoErrors();

        $this->assertTrue($repo->fresh()->is_public);
    }

    public function test_last_cover_of_public_repository_cannot_be_removed(): void
    {
        Storage::put('files/test/portada.png', 'img');
        [$user, $repo] = $this->memberWithRepository([
            'is_public' => true,
            'images' => json_encode(['files/test/portada.png']),
        ]);

        $this->actingAs($user)
            ->delete(action([FileController::class, 'destroyImage'], [$repo, 0]))
            ->assertSessionHasErrors('images');

        $this->assertCount(1, $repo->fresh()->imagePaths());
        Storage::assertExists('files/test/portada.png');
    }

    public function test_member_can_toggle_file_visibility(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($user->id);

        $file = File::factory()->create([
            'repository_id' => $repo->id,
            'is_public' => false,
        ]);

        $this->actingAs($user)
            ->put(route('files.update', [$repo, $file]), [
                'is_public' => true,
            ])
            ->assertRedirect(route('repositories.account.show', [
                'repository' => $repo,
                'tab' => 'files',
            ]));

        $this->assertTrue($file->fresh()?->is_public);
    }

    public function test_member_can_delete_file(): void
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($user->id);

        Storage::put('files/test/demo.pdf', 'contenido');
        $file = File::factory()->create([
            'repository_id' => $repo->id,
            'file_path' => 'files/test/demo.pdf',
        ]);

        $this->actingAs($user)
            ->delete(route('files.destroy', [$repo, $file]))
            ->assertRedirect(route('repositories.account.show', [
                'repository' => $repo,
                'tab' => 'files',
            ]));

        $this->assertDatabaseMissing('files', ['id' => $file->id]);
        Storage::assertMissing('files/test/demo.pdf');
    }

    public function test_public_file_can_be_downloaded_by_guest(): void
    {
        Storage::put('files/test/public.pdf', 'contenido-publico');

        $file = File::factory()->public()->create([
            'file_path' => 'files/test/public.pdf',
            'original_name' => 'public.pdf',
        ]);

        $this->get(route('files.download', $file))
            ->assertOk();
    }

    public function test_private_file_cannot_be_downloaded_by_guest(): void
    {
        Storage::put('files/test/private.pdf', 'contenido-privado');

        $file = File::factory()->create([
            'file_path' => 'files/test/private.pdf',
            'is_public' => false,
        ]);

        $this->get(route('files.download', $file))
            ->assertForbidden();
    }

    public function test_non_member_cannot_upload_files(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole('teacher');

        $intruder = User::factory()->create();
        $intruder->assignRole('teacher');

        $repo = Repository::factory()->create();
        $repo->users()->attach($owner->id);

        $this->actingAs($intruder)
            ->post(route('files.store', $repo), [
                'files' => [
                    UploadedFile::fake()->create('documento.pdf', 100, 'application/pdf'),
                ],
            ])
            ->assertForbidden();
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return array{0: User, 1: Repository}
     */
    private function memberWithRepository(array $attributes = []): array
    {
        $user = User::factory()->create();
        $user->assignRole('teacher');
        $repo = Repository::factory()->create($attributes);
        $repo->users()->attach($user->id);

        return [$user, $repo];
    }
}
