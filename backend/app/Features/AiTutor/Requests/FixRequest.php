<?php

namespace App\Features\AiTutor\Requests;

use App\Features\AiTutor\Rules\MaxBytes;
use Illuminate\Foundation\Http\FormRequest;

class FixRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // The route checks the role and AiTutorService checks access to the lesson.
    }

    public function rules(): array
    {
        return [
            'challenge_id' => ['required', 'integer'],
            'code' => ['required', 'string', new MaxBytes],
            'error' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
