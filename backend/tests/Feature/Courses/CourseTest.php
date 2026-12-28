<?php

namespace Tests\Feature\Courses;

use App\Enums\CourseStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CourseTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/instructor/courses';

    private User $instructor;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->create(['role' => UserRole::INSTRUCTOR]);
        $this->category = Category::create(['name_km' => 'គេហទំព័រ', 'name_en' => 'Web', 'slug' => 'web']);
    }

    private function payload(array $changes = []): array
    {
        return [
            'title' => 'Learn HTML',
            'category_id' => $this->category->id,
            'short_description' => 'Build your first page.',
            'description' => null,
            'level' => 'BEGINNER',
            'language' => 'km',
            ...$changes,
        ];
    }

    private function course(CourseStatus $status = CourseStatus::DRAFT, bool $withLesson = true): Course
    {
        $course = new Course($this->payload());
        $course->forceFill([
            'instructor_id' => $this->instructor->id,
            'slug' => fake()->unique()->slug(),
            'status' => $status,
        ])->save();

        if ($withLesson) {
            $course->sections()->create(['title' => 'Start'])->lessons()->create(['title' => 'Hello', 'type' => 'TEXT']);
        }

        return $course;
    }

    public function test_instructor_creates_a_draft_course(): void
    {
        $this->actingAs($this->instructor)
            ->postJson(self::URL, $this->payload(['status' => 'PUBLISHED', 'instructor_id' => 999]))
            ->assertCreated()
            ->assertJsonPath('data.status', 'DRAFT')
            ->assertJsonPath('data.slug', 'learn-html')
            ->assertJsonPath('data.instructor.id', $this->instructor->id);
    }

    public function test_khmer_and_repeated_titles_get_a_unique_slug(): void
    {
        $this->actingAs($this->instructor);

        $slugs = collect(['រៀន HTML', 'រៀន HTML', '!!!', '!!!'])
            ->map(fn ($title) => $this->postJson(self::URL, $this->payload(['title' => $title]))->assertCreated()->json('data.slug'));

        $this->assertCount(4, $slugs->filter()->unique());
    }

    public function test_create_validates_input(): void
    {
        $this->actingAs($this->instructor)
            ->postJson(self::URL, ['level' => 'EXPERT', 'language' => 'fr', 'category_id' => 999])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'short_description', 'level', 'language', 'category_id']);
    }

    public function test_only_active_instructors_can_use_instructor_routes(): void
    {
        $this->getJson(self::URL)->assertUnauthorized();
        $this->get(self::URL)->assertUnauthorized(); // Also without the Accept header.

        $this->actingAs(User::factory()->create())->getJson(self::URL)->assertForbidden();

        $blocked = User::factory()->create(['role' => UserRole::INSTRUCTOR, 'status' => UserStatus::BLOCKED]);
        $this->actingAs($blocked)->getJson(self::URL)->assertForbidden();
    }

    public function test_list_shows_only_own_courses_and_filters(): void
    {
        $mine = $this->course();
        $this->course(CourseStatus::PUBLISHED);
        $this->course()->forceFill(['instructor_id' => User::factory()->create()->id])->save();
        Enrollment::create(['user_id' => User::factory()->create()->id, 'course_id' => $mine->id]);

        $this->actingAs($this->instructor);
        $this->getJson(self::URL)->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('meta.total', 2);
        $this->getJson(self::URL.'?status=DRAFT')->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.students_count', 1)
            ->assertJsonPath('data.0.lessons_count', 1);
        $this->getJson(self::URL.'?q=html')->assertJsonCount(2, 'data');
        $this->getJson(self::URL.'?q=%25')->assertJsonCount(0, 'data');
        $this->getJson(self::URL.'?status=NOPE')->assertUnprocessable();
    }

    public function test_other_instructors_cannot_touch_the_course(): void
    {
        $url = self::URL.'/'.$this->course()->id;
        $this->actingAs(User::factory()->create(['role' => UserRole::INSTRUCTOR]));

        $this->getJson($url)->assertForbidden();
        $this->putJson($url, $this->payload())->assertForbidden();
        $this->deleteJson($url)->assertForbidden();
        $this->postJson("$url/submit")->assertForbidden();
        $this->postJson("$url/thumbnail")->assertForbidden();
    }

    public function test_owner_opens_and_updates_the_full_course(): void
    {
        $course = $this->course();
        $url = self::URL.'/'.$course->id;
        $this->actingAs($this->instructor);

        $this->getJson($url)->assertOk()
            ->assertJsonPath('data.sections.0.lessons.0.title', 'Hello')
            ->assertJsonPath('data.quiz', null);

        $this->putJson($url, $this->payload(['title' => 'New title']))->assertOk()
            ->assertJsonPath('data.title', 'New title')
            ->assertJsonPath('data.slug', $course->slug);

        $this->getJson(self::URL.'/999')->assertNotFound();
    }

    public function test_thumbnail_upload_replaces_the_old_file_and_refuses_bad_files(): void
    {
        Storage::fake('public');
        $course = $this->course();
        $url = self::URL."/{$course->id}/thumbnail";
        $this->actingAs($this->instructor);

        $this->postJson($url, ['thumbnail' => UploadedFile::fake()->image('a.png')])->assertOk();
        $first = $course->refresh()->thumbnail_path;
        $this->postJson($url, ['thumbnail' => UploadedFile::fake()->image('b.jpg')])->assertOk();

        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($course->refresh()->thumbnail_path);

        $this->postJson($url, ['thumbnail' => UploadedFile::fake()->image('c.png')->size(2049)])->assertUnprocessable();
        $this->postJson($url, ['thumbnail' => UploadedFile::fake()->createWithContent('d.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')])->assertUnprocessable();
    }

    public function test_delete_is_refused_when_the_course_has_students(): void
    {
        $course = $this->course();
        $enrollment = Enrollment::create(['user_id' => User::factory()->create()->id, 'course_id' => $course->id]);
        $this->actingAs($this->instructor);

        $this->deleteJson(self::URL.'/'.$course->id)->assertConflict()->assertJsonPath('code', 'COURSE_HAS_STUDENTS');

        $enrollment->delete();
        $this->deleteJson(self::URL.'/'.$course->id)->assertOk();
        $this->assertSoftDeleted($course);
    }

    public function test_submit_needs_a_lesson_and_the_right_status(): void
    {
        $this->actingAs($this->instructor);

        $empty = $this->course(withLesson: false);
        $this->postJson(self::URL."/{$empty->id}/submit")->assertConflict()->assertJsonPath('code', 'COURSE_NO_LESSONS');

        $course = $this->course(CourseStatus::REJECTED);
        $url = self::URL.'/'.$course->id;
        $this->postJson("$url/submit")->assertOk()->assertJsonPath('data.status', 'PENDING');
        $this->postJson("$url/submit")->assertConflict()->assertJsonPath('code', 'COURSE_WRONG_STATUS');
        $this->putJson($url, $this->payload())->assertConflict()->assertJsonPath('code', 'COURSE_PENDING');
    }

    public function test_admin_approves_and_unpublishes(): void
    {
        $course = $this->course(CourseStatus::PENDING);
        $student = User::factory()->create();
        Enrollment::create(['user_id' => $student->id, 'course_id' => $course->id]);
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $url = "/api/v1/admin/courses/{$course->id}";
        $this->actingAs($admin);

        $this->getJson('/api/v1/admin/courses?status=PENDING')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson($url)->assertOk()->assertJsonPath('data.sections.0.title', 'Start');
        $this->postJson("$url/unpublish")->assertConflict();
        $this->postJson("$url/approve")->assertOk()->assertJsonPath('data.status', 'PUBLISHED');
        $this->assertSame($admin->id, $course->refresh()->reviewed_by);
        $this->assertNotNull($course->published_at);
        $this->postJson("$url/approve")->assertConflict();
        $this->postJson("$url/unpublish")->assertOk()->assertJsonPath('data.status', 'DRAFT');
        $this->assertDatabaseCount('enrollments', 1);
    }

    public function test_admin_rejects_with_a_reason(): void
    {
        $url = "/api/v1/admin/courses/{$this->course(CourseStatus::PENDING)->id}/reject";
        $this->actingAs(User::factory()->create(['role' => UserRole::ADMIN]));

        $this->postJson($url)->assertUnprocessable();
        $this->postJson($url, ['reason' => 'Add tests.'])->assertOk()
            ->assertJsonPath('data.status', 'REJECTED')
            ->assertJsonPath('data.rejection_reason', 'Add tests.');
    }

    public function test_instructors_cannot_approve(): void
    {
        $course = $this->course(CourseStatus::PENDING);

        $this->actingAs($this->instructor)->postJson("/api/v1/admin/courses/{$course->id}/approve")->assertForbidden();
        $this->assertSame(CourseStatus::PENDING, $course->refresh()->status);
    }
}
