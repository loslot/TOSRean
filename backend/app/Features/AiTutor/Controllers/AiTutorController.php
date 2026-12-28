<?php

namespace App\Features\AiTutor\Controllers;

use App\Features\AiTutor\Requests\AskRequest;
use App\Features\AiTutor\Requests\FeedbackRequest;
use App\Features\AiTutor\Requests\FixRequest;
use App\Features\AiTutor\Requests\HintRequest;
use App\Features\AiTutor\Resources\AiMessageResource;
use App\Features\AiTutor\Services\AiTutorService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiTutorController extends Controller
{
    public function __construct(private readonly AiTutorService $tutor) {}

    public function usage(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->tutor->usage($request->user())]);
    }

    public function ask(AskRequest $request): JsonResponse
    {
        return $this->reply($request, $this->tutor->ask($request->user(), $request->validated()));
    }

    public function hint(HintRequest $request): JsonResponse
    {
        return $this->reply($request, $this->tutor->hint($request->user(), $request->validated()));
    }

    public function fix(FixRequest $request): JsonResponse
    {
        return $this->reply($request, $this->tutor->fix($request->user(), $request->validated()));
    }

    public function feedback(FeedbackRequest $request): JsonResponse
    {
        return $this->reply($request, $this->tutor->feedback($request->user(), $request->validated()));
    }

    public function messages(Request $request)
    {
        $filters = $request->validate([
            'lesson_id' => ['nullable', 'integer'],
            'challenge_id' => ['nullable', 'integer'],
        ]);

        return AiMessageResource::collection($this->tutor->messages($request->user(), $filters));
    }

    /** The saved message plus used_today and daily_limit. */
    private function reply(Request $request, array $result): JsonResponse
    {
        ['message' => $message, 'used_today' => $used, 'daily_limit' => $limit] = $result;

        return response()->json(['data' => [
            ...(new AiMessageResource($message))->resolve($request),
            'used_today' => $used,
            'daily_limit' => $limit,
        ]]);
    }
}
