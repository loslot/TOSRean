<?php

namespace App\Features\Lessons\Controllers;

use App\Features\Lessons\Requests\SaveLessonRequest;
use App\Features\Lessons\Resources\LessonResource;
use App\Features\Lessons\Services\LessonService;
use App\Http\Controllers\Controller;
use App\Models\CourseSection;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class LessonController extends Controller
{
    public function __construct(private readonly LessonService $lessons) {}

    public function store(SaveLessonRequest $request, int $id): JsonResponse
    {
        $lesson = $this->lessons->addLesson(CourseSection::findOrFail($id), $request->validated());

        return (new LessonResource($lesson))->response()->setStatusCode(201);
    }

    public function update(SaveLessonRequest $request, int $id): LessonResource
    {
        return new LessonResource($this->lessons->updateLesson(Lesson::findOrFail($id), $request->validated()));
    }

    public function destroy(int $id): JsonResponse
    {
        $lesson = Lesson::findOrFail($id);
        Gate::authorize('manage', $lesson);
        $this->lessons->deleteLesson($lesson);

        return response()->json(['data' => null]);
    }
}
