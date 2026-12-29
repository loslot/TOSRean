<?php

namespace App\Features\Lessons\Services;

use App\Enums\CourseStatus;
use App\Exceptions\ApiException;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class LessonService
{
    /** Guests read this: only a free preview of a published course. */
    public function findPreview(int $id): Lesson
    {
        return Lesson::query()
            ->where('is_preview', true)
            ->whereHas('section.course', fn ($query) => $query->where('status', CourseStatus::PUBLISHED))
            ->findOrFail($id);
    }

    public function addSection(Course $course, string $title): CourseSection
    {
        return $this->change($course->id, fn (Course $course) => $course->sections()->create([
            'title' => $title,
            'position' => $course->sections()->max('position') + 1,
        ]));
    }

    /** @param array{title?: string, position?: int} $data */
    public function updateSection(CourseSection $section, array $data): CourseSection
    {
        return $this->change($section->course_id, function (Course $course) use ($section, $data) {
            if (isset($data['title'])) {
                $section->update(['title' => $data['title']]);
            }

            if (isset($data['position'])) {
                $this->move($course->sections(), $section, $data['position']);
            }

            return $section->refresh();
        });
    }

    public function deleteSection(CourseSection $section): void
    {
        $this->change($section->course_id, fn () => $section->delete());
    }

    public function addLesson(CourseSection $section, array $data): Lesson
    {
        return $this->change($section->course_id, fn () => $section->lessons()->create([
            ...$data,
            'position' => $section->lessons()->max('position') + 1,
        ]));
    }

    public function updateLesson(Lesson $lesson, array $data): Lesson
    {
        return $this->change($lesson->section->course_id, function () use ($lesson, $data) {
            if (isset($data['position'])) {
                $this->move($lesson->section->lessons(), $lesson, $data['position']);
            } else {
                $lesson->update($data);
            }

            return $lesson->refresh();
        });
    }

    public function deleteLesson(Lesson $lesson): void
    {
        $this->change($lesson->section->course_id, fn () => $lesson->delete());
    }

    /** @param HasMany<covariant Model, covariant Model> $siblings Position 1 is the first of them. The others are numbered again, so there are no gaps. */
    private function move(HasMany $siblings, Model $item, int $position): void
    {
        $ids = $siblings->pluck('id')->reject(fn (int $id) => $id === $item->id)->values();
        $ids->splice($position - 1, 0, [$item->id]);

        foreach ($ids as $index => $id) {
            $item->newQuery()->whereKey($id)->update(['position' => $index + 1]);
        }
    }

    /** Locks the course, so it cannot be sent for approval during the change. */
    private function change(int $courseId, callable $callback): mixed
    {
        return DB::transaction(function () use ($courseId, $callback) {
            $course = Course::lockForUpdate()->findOrFail($courseId);

            if ($course->status === CourseStatus::PENDING) {
                throw new ApiException(409, 'COURSE_PENDING', 'This course is waiting for approval and cannot be changed now.');
            }

            return $callback($course);
        });
    }
}
