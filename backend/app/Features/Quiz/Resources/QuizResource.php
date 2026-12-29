<?php

namespace App\Features\Quiz\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** For the course owner only: it includes the correct answers. Never return it to a student. */
class QuizResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            ...$this->resource->only(['id', 'title', 'instructions', 'pass_score', 'max_attempts']),
            'questions' => $this->questions->map(fn ($question) => [
                ...$question->only(['id', 'question_text', 'explanation', 'position']),
                'options' => $question->options->map->only(['id', 'option_text', 'is_correct', 'position']),
            ]),
        ];
    }
}
