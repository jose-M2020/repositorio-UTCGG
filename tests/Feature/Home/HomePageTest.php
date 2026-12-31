<?php

namespace Tests\Feature\Home;

use App\Models\AcademicPeriod;
use App\Models\Repository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedDomainLookups();
    }

    public function test_home_page_renders_only_public_repositories(): void
    {
        Repository::factory()->create(['title' => 'Publico A', 'is_public' => true]);
        Repository::factory()->create(['title' => 'Publico B', 'is_public' => true]);
        Repository::factory()->private()->create(['title' => 'Privado']);

        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('public/home')
            ->where('latest', fn ($latest) => collect($latest)->pluck('title')->sort()->values()->all() === ['Publico A', 'Publico B'])
            ->where('stats.projects', 2));
    }

    public function test_all_featured_projects_are_listed_last_marked_first_and_do_not_repeat_in_latest(): void
    {
        $featured = collect(range(1, 6))->map(fn (int $day): Repository => Repository::factory()->create([
            'is_public' => true,
            'featured_at' => now()->subDays($day),
        ]));
        $regular = Repository::factory()->create(['is_public' => true, 'created_at' => now()->subYear()]);

        $response = $this->get(route('home'))->assertOk();

        $this->assertSame(
            $featured->pluck('id')->all(),
            array_column($response->inertiaProps('featured'), 'id'),
        );
        $this->assertSame(
            [$regular->id],
            array_column($response->inertiaProps('latest'), 'id'),
        );
    }

    public function test_nothing_is_featured_until_someone_marks_it(): void
    {
        Repository::factory()->count(6)->create(['is_public' => true]);

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page->has('featured', 0)->has('latest', 4));
    }

    public function test_projects_tell_their_academic_year_and_whether_they_have_a_cover(): void
    {
        $period = AcademicPeriod::factory()->create();
        $complete = Repository::factory()->create([
            'is_public' => true,
            'academic_period_id' => $period->id,
            'images' => json_encode(['files/cover.png']),
        ]);
        $bare = Repository::factory()->create([
            'is_public' => true,
            'academic_period_id' => null,
            'images' => null,
        ]);

        $latest = collect($this->get(route('home'))->assertOk()->inertiaProps('latest'))->keyBy('id');

        $this->assertSame($period->starts_at->year, $latest[$complete->id]['year']);
        $this->assertTrue($latest[$complete->id]['has_cover']);
        $this->assertNull($latest[$bare->id]['year']);
        $this->assertFalse($latest[$bare->id]['has_cover']);
    }

    public function test_career_cards_count_only_public_projects(): void
    {
        $careerId = $this->careerId('TIC');
        Repository::factory()->count(2)->create(['career_id' => $careerId, 'is_public' => true]);
        Repository::factory()->private()->create(['career_id' => $careerId]);

        $careers = $this->get(route('home'))->assertOk()->inertiaProps('careers');

        $this->assertSame(2, collect($careers)->firstWhere('code', 'TIC')['public_projects_count']);
    }

    public function test_topics_are_the_most_used_keywords_of_public_projects(): void
    {
        Repository::factory()->create(['keywords' => 'IoT, riego', 'is_public' => true]);
        Repository::factory()->create(['keywords' => 'iot', 'is_public' => true]);
        Repository::factory()->private()->create(['keywords' => 'secreto']);

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page->where('topics', ['iot', 'riego']));
    }

    public function test_about_page_renders(): void
    {
        $response = $this->get(route('about'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component('public/about'));
    }
}
