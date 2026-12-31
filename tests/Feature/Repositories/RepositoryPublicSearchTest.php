<?php

namespace Tests\Feature\Repositories;

use App\Models\Repository;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RepositoryPublicSearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
    }

    public function test_one_search_covers_title_description_keywords_and_author(): void
    {
        $project = Repository::factory()->create([
            'title' => 'Riego automatizado',
            'description' => 'Control de humedad para parcelas',
            'keywords' => 'sensores, iot',
            'is_public' => true,
        ]);
        $project->users()->attach(User::factory()->create([
            'first_name' => 'Ana',
            'last_name' => 'López',
        ]));
        Repository::factory()->create([
            'title' => 'Otro proyecto',
            'description' => 'Sin relación',
            'keywords' => 'cocina',
            'is_public' => true,
        ]);

        foreach (['riego', 'humedad', 'iot', 'Ana López', 'López riego'] as $search) {
            $this->assertSame([$project->id], $this->searchIds($search), "Search: {$search}");
        }

        $this->assertSame([], $this->searchIds('Ana cocina'));
    }

    public function test_search_never_returns_private_projects(): void
    {
        Repository::factory()->private()->create(['title' => 'Riego privado']);

        $this->assertSame([], $this->searchIds('riego'));
    }

    /**
     * @return list<int>
     */
    private function searchIds(string $search): array
    {
        $response = $this->get(route('repositories.index', ['query' => $search]))->assertOk();

        return array_column($response->inertiaProps('repositories.data'), 'id');
    }
}
