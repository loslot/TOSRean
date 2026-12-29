<?php

namespace Tests\Feature\Lessons;

use App\Enums\CourseStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LessonTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/instructor';

    private User $instructor;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();

        $this->instructor = User::factory()->create(['role' => UserRole::INSTRUCTOR]);
        $category = Category::create(['name_km' => 'គេហទំព័រ', 'name_en' => 'Web', 'slug' => 'web']);
        $this->course = (new Course)->forceFill([
            'title' => 'HTML', 'slug' => 'html', 'short_description' => 'Pages', 'category_id' => $category->id,
            'instructor_id' => $this->instructor->id, 'status' => CourseStatus::DRAFT,
        ]);
        $this->course->save();
        $this->actingAs($this->instructor);
    }

    private static function lesson(array $changes = []): array
    {
        return [
            'title' => 'មេរៀនទី ១', 'type' => 'VIDEO', 'video_url' => 'https://youtu.be/W6NZfCO5SIk',
            'content' => null, 'duration_minutes' => 48, 'is_preview' => false, ...$changes,
        ];
    }

    private function section(string $title = 'Start'): CourseSection
    {
        $id = $this->postJson(self::URL."/courses/{$this->course->id}/sections", ['title' => $title])->assertCreated()->json('data.id');

        return CourseSection::findOrFail($id);
    }

    private function titles(): array
    {
        return $this->getJson(self::URL."/courses/{$this->course->id}")->assertOk()->json('data.sections.*.title');
    }

    public function test_sections_are_added_renamed_moved_and_deleted(): void
    {
        [$a, $b, $c] = [$this->section('A'), $this->section('B'), $this->section('C')];
        $this->assertSame(['A', 'B', 'C'], $this->titles());

        $this->putJson(self::URL."/sections/{$c->id}", ['position' => 1])->assertOk()->assertJsonPath('data.position', 1);
        $this->assertSame(['C', 'A', 'B'], $this->titles());
        $this->putJson(self::URL."/sections/{$c->id}", ['position' => 2])->assertOk();
        $this->assertSame(['A', 'C', 'B'], $this->titles());
        $this->putJson(self::URL."/sections/{$a->id}", ['position' => 99])->assertOk()->assertJsonPath('data.position', 3);
        $this->putJson(self::URL."/sections/{$b->id}", ['title' => 'New'])->assertOk()->assertJsonPath('data.title', 'New');
        $this->assertSame(['C', 'New', 'A'], $this->titles());

        $b->lessons()->create(self::lesson());
        $this->deleteJson(self::URL."/sections/{$b->id}")->assertOk();
        $this->assertSame(['C', 'A'], $this->titles());
        $this->assertDatabaseEmpty('lessons');
    }

    public function test_section_validates_input(): void
    {
        $id = $this->section()->id;

        $this->postJson(self::URL."/courses/{$this->course->id}/sections", ['title' => ' '])->assertJsonValidationErrors('title');
        foreach ([[], ['title' => ''], ['title' => str_repeat('a', 201)], ['position' => 0]] as $body) {
            $this->putJson(self::URL."/sections/$id", $body)->assertUnprocessable();
        }
    }

    public function test_lessons_are_added_changed_and_deleted(): void
    {
        $section = $this->section();
        $url = self::URL."/sections/{$section->id}/lessons";

        $id = $this->postJson($url, self::lesson(['position' => 50, 'section_id' => 999]))->assertCreated()
            ->assertJsonPath('data.title', 'មេរៀនទី ១')->assertJsonPath('data.position', 1)->json('data.id');
        $this->postJson($url, self::lesson(['title' => 'Two']))->assertCreated()->assertJsonPath('data.position', 2);

        $this->putJson(self::URL."/lessons/$id", self::lesson(['title' => 'One', 'content' => 'Notes', 'is_preview' => true]))->assertOk()
            ->assertJsonPath('data.content', 'Notes')->assertJsonPath('data.is_preview', true)->assertJsonPath('data.position', 1);
        $this->getJson(self::URL."/courses/{$this->course->id}")->assertJsonPath('data.sections.0.lessons.*.title', ['One', 'Two']);

        $this->deleteJson(self::URL."/lessons/$id")->assertOk();
        $this->assertDatabaseMissing('lessons', ['id' => $id]);
    }

    public function test_lessons_move_inside_their_section_only(): void
    {
        [$first, $other] = [$this->section('A'), $this->section('B')];
        $ids = array_map(fn (string $title) => $first->lessons()->create(self::lesson(['title' => $title, 'position' => 1]))->id, ['One', 'Two', 'Three']);
        $other->lessons()->create(self::lesson(['title' => 'Other', 'position' => 7]));
        $titles = fn () => $this->getJson(self::URL."/courses/{$this->course->id}")->json('data.sections.0.lessons.*.title');

        $this->putJson(self::URL."/lessons/{$ids[2]}", ['position' => 1, 'title' => 'Ignored'])->assertOk()->assertJsonPath('data.position', 1);
        $this->assertSame(['Three', 'One', 'Two'], $titles());
        $this->putJson(self::URL."/lessons/{$ids[2]}", ['position' => 3])->assertOk()->assertJsonPath('data.position', 3);
        $this->assertSame(['One', 'Two', 'Three'], $titles());
        $this->assertDatabaseHas('lessons', ['title' => 'Other', 'position' => 7]);
        $this->putJson(self::URL."/lessons/{$ids[0]}", ['position' => 0])->assertUnprocessable();
    }

    public function test_lesson_validates_input(): void
    {
        $url = self::URL."/sections/{$this->section()->id}/lessons";

        foreach ([
            'title' => '', 'type' => 'CODE', 'content' => str_repeat('a', 10001), 'duration_minutes' => 0, 'is_preview' => 'maybe',
            'video_url' => 'https://vimeo.com/123',
        ] as $field => $value) {
            $this->postJson($url, self::lesson([$field => $value]))->assertUnprocessable()->assertJsonValidationErrors($field);
        }
    }

    public function test_nothing_changes_while_the_course_waits_for_approval(): void
    {
        $section = $this->section();
        $lesson = $section->lessons()->create(self::lesson());
        $this->course->forceFill(['status' => CourseStatus::PENDING])->save();

        foreach ([
            $this->postJson(self::URL."/courses/{$this->course->id}/sections", ['title' => 'B']),
            $this->putJson(self::URL."/sections/{$section->id}", ['title' => 'B']),
            $this->deleteJson(self::URL."/sections/{$section->id}"),
            $this->postJson(self::URL."/sections/{$section->id}/lessons", self::lesson()),
            $this->putJson(self::URL."/lessons/{$lesson->id}", self::lesson(['title' => 'B'])),
            $this->deleteJson(self::URL."/lessons/{$lesson->id}"),
        ] as $response) {
            $response->assertConflict()->assertJsonPath('code', 'COURSE_PENDING');
        }

        $this->assertSame([1, 1], [CourseSection::count(), Lesson::where('title', 'មេរៀនទី ១')->count()]);
    }

    public function test_only_the_course_owner_can_edit(): void
    {
        $section = $this->section();
        $lesson = $section->lessons()->create(self::lesson());

        foreach ([UserRole::INSTRUCTOR, UserRole::STUDENT, UserRole::ADMIN] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            $this->postJson(self::URL."/courses/{$this->course->id}/sections", ['title' => 'B'])->assertForbidden();
            $this->putJson(self::URL."/sections/{$section->id}", ['title' => 'B'])->assertForbidden();
            $this->deleteJson(self::URL."/sections/{$section->id}")->assertForbidden();
            $this->postJson(self::URL."/sections/{$section->id}/lessons", self::lesson())->assertForbidden();
            $this->putJson(self::URL."/lessons/{$lesson->id}", self::lesson())->assertForbidden();
            $this->deleteJson(self::URL."/lessons/{$lesson->id}")->assertForbidden();
        }

        // Nobody edits the lessons of a deleted course.
        $this->course->delete();
        $this->actingAs($this->instructor)->deleteJson(self::URL."/lessons/{$lesson->id}")->assertForbidden();
    }

    public function test_guests_open_only_free_previews_of_published_courses(): void
    {
        $section = $this->section();
        $free = $section->lessons()->create(self::lesson(['is_preview' => true]));
        $paid = $section->lessons()->create(self::lesson());
        $this->app['auth']->forgetGuards();

        $this->getJson("/api/v1/lessons/{$free->id}/preview")->assertNotFound();

        $this->course->forceFill(['status' => CourseStatus::PUBLISHED])->save();
        $this->getJson("/api/v1/lessons/{$free->id}/preview")->assertOk()->assertJsonPath('data.video_url', 'https://youtu.be/W6NZfCO5SIk');
        $this->getJson("/api/v1/lessons/{$paid->id}/preview")->assertNotFound();

        $this->course->delete();
        $this->getJson("/api/v1/lessons/{$free->id}/preview")->assertNotFound();
    }
}
