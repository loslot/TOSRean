<?php

namespace App\Features\Courses\Services;

use App\Enums\CourseStatus;
use App\Exceptions\ApiException;
use App\Models\Course;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class CourseApprovalService
{
    public function list(?string $status): LengthAwarePaginator
    {
        return Course::query()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->with(['category', 'instructor'])
            ->withCount(['enrollments', 'lessons'])
            ->latest('updated_at')
            ->latest('id')
            ->paginate(CourseService::PER_PAGE);
    }

    public function approve(int $id, User $admin): Course
    {
        return $this->move($id, CourseStatus::PENDING, [
            'status' => CourseStatus::PUBLISHED,
            'reviewed_by' => $admin->id,
            'rejection_reason' => null,
            'published_at' => now(),
        ]);
    }

    public function reject(int $id, User $admin, string $reason): Course
    {
        return $this->move($id, CourseStatus::PENDING, [
            'status' => CourseStatus::REJECTED,
            'reviewed_by' => $admin->id,
            'rejection_reason' => $reason,
        ]);
    }

    /** Enrollments are not touched, so enrolled students keep access. */
    public function unpublish(int $id): Course
    {
        return $this->move($id, CourseStatus::PUBLISHED, ['status' => CourseStatus::DRAFT]);
    }

    private function move(int $id, CourseStatus $from, array $changes): Course
    {
        return DB::transaction(function () use ($id, $from, $changes) {
            $course = Course::lockForUpdate()->findOrFail($id);

            if ($course->status !== $from) {
                throw new ApiException(409, 'COURSE_WRONG_STATUS', "This is only possible for a course with status {$from->value}.");
            }

            $course->forceFill($changes)->save();

            return $course;
        });
    }
}
