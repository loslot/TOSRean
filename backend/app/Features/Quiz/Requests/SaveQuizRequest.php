<?php

namespace App\Features\Quiz\Requests;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;

class SaveQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('manage', Course::findOrFail($this->route('id')));
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'instructions' => ['nullable', 'string', 'max:5000'],
            'pass_score' => ['required', 'integer', 'between:1,100'],
            // Empty means unlimited.
            'max_attempts' => ['nullable', 'integer', 'between:1,99'],
        ];
    }
}
