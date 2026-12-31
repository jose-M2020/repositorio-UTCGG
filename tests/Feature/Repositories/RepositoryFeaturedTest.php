<?php

namespace Tests\Feature\Repositories;

use App\Models\Repository;
use App\Models\User;
use Database\Seeders\Foundation\PermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RepositoryFeaturedTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
        $this->seed(PermissionsSeeder::class);
    }

    private function userWithRole(string $role): User
    {
        $user = User::factory()->create();
        $user->assignRole($role);

        return $user;
    }

    public function test_director_features_and_unfeatures_a_project_without_being_a_member(): void
    {
        $repository = Repository::factory()->create(['is_public' => true, 'updated_at' => now()->subMonth()]);
        $updatedAt = $repository->fresh()->updated_at;
        $director = $this->userWithRole('director');

        $this->actingAs($director)
            ->patch(route('repositories.featured.update', $repository), ['featured' => true])
            ->assertRedirect();

        $this->assertNotNull($repository->fresh()->featured_at);
        $this->assertEquals($updatedAt, $repository->fresh()->updated_at);

        $this->patch(route('repositories.featured.update', $repository), ['featured' => false])
            ->assertRedirect();

        $this->assertNull($repository->fresh()->featured_at);
    }

    public function test_member_without_the_permission_cannot_feature_the_project(): void
    {
        $repository = Repository::factory()->create(['is_public' => true]);
        $teacher = $this->userWithRole('teacher');
        $repository->users()->attach($teacher->id);

        $this->actingAs($teacher)
            ->patch(route('repositories.featured.update', $repository), ['featured' => true])
            ->assertForbidden();

        $this->assertNull($repository->fresh()->featured_at);
    }

    public function test_private_project_cannot_be_featured(): void
    {
        $repository = Repository::factory()->private()->create();

        $this->actingAs($this->userWithRole('director'))
            ->patch(route('repositories.featured.update', $repository), ['featured' => true])
            ->assertSessionHasErrors('featured');
    }

    public function test_making_a_project_private_removes_the_mark(): void
    {
        $repository = Repository::factory()->create(['is_public' => true, 'featured_at' => now()]);

        $repository->update(['is_public' => false]);

        $this->assertNull($repository->fresh()->featured_at);
    }
}
