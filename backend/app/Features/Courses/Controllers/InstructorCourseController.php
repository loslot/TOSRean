<?php

namespace App\Features\Courses\Controllers;

use App\Enums\CourseStatus;
use App\Features\Courses\Requests\SaveCourseRequest;
use App\Features\Courses\Requests\UploadThumbnailRequest;
use App\Features\Courses\Resources\InstructorCourseResource;
use App\Features\Courses\Services\CourseService;
use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class InstructorCourseController extends Controller
{
    public function __construct(private readonly CourseService $courses) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'status' => ['nullable', Rule::enum(CourseStatus::class)],
            'q' => ['nullable', 'string', 'max:200'],
        ]);

        return InstructorCourseResource::collection($this->courses->listForInstructor($request->user(), $filters));
    }

    public function store(SaveCourseRequest $request): JsonResponse
    {
        $course = $this->courses->create($request->user(), $request->validated());

        return $this->full($course)->response()->setStatusCode(201);
    }

    public function show(int $id): InstructorCourseResource
    {
        return $this->full($this->ownCourse($id));
    }

    public function update(SaveCourseRequest $request, int $id): InstructorCourseResource
    {
        return $this->full($this->courses->update($this->ownCourse($id), $request->validated()));
    }

    public function uploadThumbnail(UploadThumbnailRequest $request, int $id): InstructorCourseResource
    {
        return $this->full($this->courses->saveThumbnail($this->ownCourse($id), $request->file('thumbnail')));
    }

    public function destroy(int $id): JsonResponse
    {
        $this->courses->delete($this->ownCourse($id));

        return response()->json(['data' => null]);
    }

    public function submit(int $id): InstructorCourseResource
    {
        return $this->full($this->courses->submit($this->ownCourse($id)));
    }

    private function ownCourse(int $id): Course
    {
        $course = Course::findOrFail($id);
        Gate::authorize('manage', $course);

        return $course;
    }

    private function full(Course $course): InstructorCourseResource
    {
        return new InstructorCourseResource($this->courses->loadFull($course));
    }
}
