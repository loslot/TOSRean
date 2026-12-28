<?php

namespace App\Features\AiTutor\Requests;

use App\Features\AiTutor\Rules\MaxBytes;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // The route checks the role and AiTutorService checks access to the lesson.
    }

    public function rules(): array
    {
        return [
            'question' => ['required', 'string', 'max:1000'],
            'code' => ['nullable', 'string', new MaxBytes],
            'language' => ['nullable', Rule::in(['javascript', 'python', 'html'])],
            'lesson_id' => ['nullable', 'integer'],
            'challenge_id' => ['nullable', 'integer'],
        ];
    }
}
