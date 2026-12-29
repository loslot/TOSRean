<?php

namespace Tests\Feature\Catalog;

use App\Enums\CourseStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/courses';

    private User $instructor;

    private Category $web;

    private Category $python;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->create([
            'role' => UserRole::INSTRUCTOR, 'full_name' => 'Teacher', 'bio' => 'Teaches web.', 'email' => 'private@example.com', 'phone_number' => '012999888',
        ]);
        $this->web = Category::create(['name_km' => 'គេហទំព័រ', 'name_en' => 'Web', 'slug' => 'web']);
        $this->python = Category::create(['name_km' => 'Python', 'name_en' => 'Python', 'slug' => 'python']);
    }

    private function course(string $slug, array $changes = []): Course
    {
        $course = new Course;
        $course->forceFill([
            'title' => $slug, 'slug' => $slug, 'short_description' => 'Short text.', 'category_id' => $this->web->id,
            'level' => 'BEGINNER', 'language' => 'km', 'instructor_id' => $this->instructor->id,
            'status' => CourseStatus::PUBLISHED, 'published_at' => now(), ...$changes,
        ])->save();

        return $course;
    }

    /** @return list<string> */
    private function slugs(array $query = []): array
    {
        return $this->getJson(self::URL.'?'.http_build_query($query))->assertOk()->json('data.*.slug');
    }

    public function test_guests_see_only_published_courses(): void
    {
        $this->course('open');
        $this->course('deleted')->delete();
        foreach ([CourseStatus::DRAFT, CourseStatus::PENDING, CourseStatus::REJECTED] as $status) {
            $this->course($status->value, ['status' => $status]);
            $this->getJson(self::URL.'/'.$status->value)->assertNotFound();
        }

        $this->assertSame(['open'], $this->slugs());
        $this->getJson(self::URL.'/deleted')->assertNotFound();
        $this->getJson(self::URL.'/unknown')->assertNotFound();
    }

    public function test_search_and_filters(): void
    {
        $this->course('khmer-html', ['title' => 'រៀន HTML']);
        $this->course('python-data', [
            'title' => 'Data 100%', 'short_description' => 'Lists and files.', 'category_id' => $this->python->id, 'level' => 'ADVANCED', 'language' => 'en',
        ]);

        $this->assertSame(['khmer-html'], $this->slugs(['q' => 'html']));
        $this->assertSame(['khmer-html'], $this->slugs(['q' => 'រៀន']));
        $this->assertSame(['python-data'], $this->slugs(['q' => 'LISTS']));
        $this->assertSame(['python-data'], $this->slugs(['category' => 'python']));
        $this->assertSame(['python-data'], $this->slugs(['level' => 'ADVANCED']));
        $this->assertSame(['khmer-html'], $this->slugs(['language' => 'km']));
        // The search must not cancel the other filters.
        $this->assertSame([], $this->slugs(['q' => 'html', 'category' => 'python']));
        $this->assertSame([], $this->slugs(['category' => 'unknown']));
        $this->getJson(self::URL.'?level=EXPERT&language=fr&sort=price')->assertUnprocessable()->assertJsonValidationErrors(['level', 'language', 'sort']);
    }

    public function test_sort_by_newest_or_most_students(): void
    {
        $old = $this->course('old', ['published_at' => now()->subWeek()]);
        $this->course('new');
        Enrollment::create(['user_id' => User::factory()->create()->id, 'course_id' => $old->id]);

        $this->assertSame(['new', 'old'], $this->slugs());
        $this->assertSame(['old', 'new'], $this->slugs(['sort' => 'popular']));
    }

    public function test_the_list_has_12_courses_per_page_and_few_queries(): void
    {
        for ($i = 1; $i <= 14; $i++) {
            $this->course("course-$i");
        }

        DB::enableQueryLog();
        $this->getJson(self::URL)->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('meta.last_page', 2)->assertJsonPath('meta.total', 14);
        $this->assertLessThanOrEqual(4, count(DB::getQueryLog()));
        $this->getJson(self::URL.'?page=2')->assertJsonCount(2, 'data');
    }

    public function test_detail_shows_the_outline_but_no_content_or_private_data(): void
    {
        $course = $this->course('html', ['description' => 'Long text.', 'thumbnail_path' => 'thumbnails/a.jpg']);
        $course->sections()->create(['title' => 'Second', 'position' => 2]);
        $first = $course->sections()->create(['title' => 'First', 'position' => 1]);
        $first->lessons()->create(['title' => 'Read', 'type' => 'TEXT', 'position' => 2, 'content' => 'SECRET_CONTENT']);
        $code = $first->lessons()->create(['title' => 'Try', 'type' => 'CODE', 'position' => 1, 'is_preview' => true, 'duration_minutes' => 5]);
        $code->challenge()->create(['language' => 'html', 'starter_code' => '', 'solution_code' => 'SECRET_SOLUTION']);
        Enrollment::create(['user_id' => User::factory()->create()->id, 'course_id' => $course->id]);

        $response = $this->getJson(self::URL.'/html')->assertOk()
            ->assertJsonPath('data.description', 'Long text.')
            ->assertJsonPath('data.category.slug', 'web')
            ->assertJsonPath('data.instructor', ['id' => $this->instructor->id, 'full_name' => 'Teacher', 'bio' => 'Teaches web.'])
            ->assertJsonPath('data.lessons_count', 2)
            ->assertJsonPath('data.students_count', 1)
            ->assertJsonPath('data.sections.*.title', ['First', 'Second'])
            ->assertJsonPath('data.sections.0.lessons.0', ['id' => $code->id, 'title' => 'Try', 'type' => 'CODE', 'duration_minutes' => 5, 'is_preview' => true])
            ->assertJsonPath('data.sections.0.lessons.1.title', 'Read');

        $this->assertStringEndsWith('/storage/thumbnails/a.jpg', $response->json('data.thumbnail_url'));
        foreach (['SECRET', 'private@example.com', '012999888'] as $secret) {
            $this->assertStringNotContainsString($secret, $response->getContent());
        }
    }

    public function test_categories_are_the_active_ones_in_order(): void
    {
        $this->web->update(['sort_order' => 2]);
        $this->python->update(['sort_order' => 1]);
        Category::create(['name_km' => 'x', 'name_en' => 'x', 'slug' => 'hidden', 'is_active' => false]);

        $this->assertSame(['python', 'web'], $this->getJson('/api/v1/categories')->assertOk()->json('data.*.slug'));
    }
}
