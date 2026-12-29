<?php

namespace App\Features\Lessons\Controllers;

use App\Features\Lessons\Requests\SaveSectionRequest;
use App\Features\Lessons\Resources\SectionResource;
use App\Features\Lessons\Services\LessonService;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class SectionController extends Controller
{
    public function __construct(private readonly LessonService $lessons) {}

    public function store(SaveSectionRequest $request, int $id): JsonResponse
    {
        $section = $this->lessons->addSection(Course::findOrFail($id), $request->validated('title'));

        return (new SectionResource($section))->response()->setStatusCode(201);
    }

    public function update(SaveSectionRequest $request, int $id): SectionResource
    {
        return new SectionResource($this->lessons->updateSection(CourseSection::findOrFail($id), $request->validated()));
    }

    public function destroy(int $id): JsonResponse
    {
        $section = CourseSection::findOrFail($id);
        Gate::authorize('manage', $section);
        $this->lessons->deleteSection($section);

        return response()->json(['data' => null]);
    }
}
