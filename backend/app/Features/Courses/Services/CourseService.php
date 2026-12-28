<?php

namespace App\Features\Courses\Services;

use App\Enums\CourseStatus;
use App\Exceptions\ApiException;
use App\Models\Course;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CourseService
{
    public const PER_PAGE = 12;

    /** @param array{status?: ?string, q?: ?string} $filters */
    public function listForInstructor(User $instructor, array $filters): LengthAwarePaginator
    {
        return Course::query()
            ->where('instructor_id', $instructor->id)
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['q'] ?? null, fn ($query, $q) => $query->whereLike('title', '%'.addcslashes($q, '%_\\').'%'))
            ->with('category')
            ->withCount(['enrollments', 'lessons'])
            ->latest('updated_at')
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    /** Everything the owner edits and the admin checks. */
    public function loadFull(Course $course): Course
    {
        return $course
            ->load(['category', 'instructor', 'sections.lessons.challenge.tests', 'quiz.questions.options'])
            ->loadCount(['enrollments', 'lessons']);
    }

    public function create(User $instructor, array $data): Course
    {
        $course = new Course($data);
        $course->instructor_id = $instructor->id;
        $course->slug = $this->uniqueSlug($data['title']);
        $course->status = CourseStatus::DRAFT;
        $course->save();

        return $course;
    }

    /** The slug stays the same, so shared links keep working. */
    public function update(Course $course, array $data): Course
    {
        return $this->change($course, function (Course $course) use ($data) {
            $this->refuseWhilePending($course);
            $course->update($data);
        });
    }

    public function saveThumbnail(Course $course, UploadedFile $file): Course
    {
        $this->refuseWhilePending($course);

        $disk = config('filesystems.uploads');
        $old = $course->thumbnail_path;
        $path = $file->store('thumbnails', $disk);

        if ($path === false) {
            throw new \RuntimeException('The thumbnail could not be saved.');
        }

        $course->thumbnail_path = $path;
        $course->save();

        if ($old) {
            Storage::disk($disk)->delete($old);
        }

        return $course;
    }

    public function delete(Course $course): void
    {
        $this->change($course, function (Course $course) {
            if ($course->enrollments()->exists()) {
                throw new ApiException(409, 'COURSE_HAS_STUDENTS', 'This course has students, so it cannot be deleted.');
            }

            $course->delete();
        });
    }

    public function submit(Course $course): Course
    {
        return $this->change($course, function (Course $course) {
            if (! in_array($course->status, [CourseStatus::DRAFT, CourseStatus::REJECTED], true)) {
                throw new ApiException(409, 'COURSE_WRONG_STATUS', 'Only a draft or rejected course can be sent for approval.');
            }

            if (! $course->lessons()->exists()) {
                throw new ApiException(409, 'COURSE_NO_LESSONS', 'Add at least 1 lesson before you send the course for approval.');
            }

            $course->status = CourseStatus::PENDING;
            $course->rejection_reason = null;
            $course->save();
        });
    }

    /** Lock the row, so two requests cannot change the same course at once. */
    private function change(Course $course, callable $callback): Course
    {
        return DB::transaction(function () use ($course, $callback) {
            $locked = Course::lockForUpdate()->findOrFail($course->id);
            $callback($locked);

            return $locked;
        });
    }

    private function refuseWhilePending(Course $course): void
    {
        if ($course->status === CourseStatus::PENDING) {
            throw new ApiException(409, 'COURSE_PENDING', 'This course is waiting for approval and cannot be changed now.');
        }
    }

    private function uniqueSlug(string $title): string
    {
        // A Khmer title can give an empty slug.
        $base = Str::limit(Str::slug($title), 200, '') ?: 'course';
        $slug = $base;

        while (Course::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.Str::lower(Str::random(6));
        }

        return $slug;
    }
}
