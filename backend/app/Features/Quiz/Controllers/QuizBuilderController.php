<?php

namespace App\Features\Quiz\Controllers;

use App\Features\Quiz\Requests\SaveQuestionRequest;
use App\Features\Quiz\Requests\SaveQuizRequest;
use App\Features\Quiz\Resources\QuizResource;
use App\Features\Quiz\Services\QuizBuilderService;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class QuizBuilderController extends Controller
{
    public function __construct(private readonly QuizBuilderService $builder) {}

    public function save(SaveQuizRequest $request, int $id): QuizResource
    {
        return $this->full($this->builder->save(Course::findOrFail($id), $request->validated()));
    }

    public function destroy(int $id): JsonResponse
    {
        $course = Course::findOrFail($id);
        Gate::authorize('manage', $course);
        $this->builder->delete($course->quiz()->firstOrFail());

        return response()->json(['data' => null]);
    }

    public function addQuestion(SaveQuestionRequest $request, int $id): JsonResponse
    {
        $quiz = $this->builder->addQuestion(Quiz::findOrFail($id), $request->validated());

        return $this->full($quiz)->response()->setStatusCode(201);
    }

    public function updateQuestion(SaveQuestionRequest $request, int $id): QuizResource
    {
        return $this->full($this->builder->updateQuestion(QuizQuestion::findOrFail($id), $request->validated()));
    }

    public function deleteQuestion(int $id): QuizResource
    {
        $question = QuizQuestion::findOrFail($id);
        Gate::authorize('manage', $question->quiz);

        return $this->full($this->builder->deleteQuestion($question));
    }

    private function full(Quiz $quiz): QuizResource
    {
        return new QuizResource($quiz->load('questions.options'));
    }
}
