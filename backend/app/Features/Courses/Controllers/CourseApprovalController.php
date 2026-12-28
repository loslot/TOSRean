<?php

namespace App\Features\Courses\Controllers;

use App\Enums\CourseStatus;
use App\Features\Courses\Requests\RejectCourseRequest;
use App\Features\Courses\Resources\InstructorCourseResource;
use App\Features\Courses\Services\CourseApprovalService;
use App\Features\Courses\Services\CourseService;
use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CourseApprovalController extends Controller
{
    public function __construct(
        private readonly CourseApprovalService $approvals,
        private readonly CourseService $courses,
    ) {}

    public function index(Request $request)
    {
        $filters = $request->validate(['status' => ['nullable', Rule::enum(CourseStatus::class)]]);

        return InstructorCourseResource::collection($this->approvals->list($filters['status'] ?? null));
    }

    public function show(int $id): InstructorCourseResource
    {
        return $this->full(Course::findOrFail($id));
    }

    public function approve(Request $request, int $id): InstructorCourseResource
    {
        return $this->full($this->approvals->approve($id, $request->user()));
    }

    public function reject(RejectCourseRequest $request, int $id): InstructorCourseResource
    {
        return $this->full($this->approvals->reject($id, $request->user(), $request->validated('reason')));
    }

    public function unpublish(int $id): InstructorCourseResource
    {
        return $this->full($this->approvals->unpublish($id));
    }

    private function full(Course $course): InstructorCourseResource
    {
        return new InstructorCourseResource($this->courses->loadFull($course));
    }
}
