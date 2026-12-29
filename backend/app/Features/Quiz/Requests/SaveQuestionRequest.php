<?php

namespace App\Features\Quiz\Requests;

use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class SaveQuestionRequest extends FormRequest
{
    /** {id} is a quiz when a question is added, and a question when it is changed. */
    public function authorize(): bool
    {
        $id = $this->route('id');
        $quiz = $this->isMethod('POST') ? Quiz::findOrFail($id) : QuizQuestion::findOrFail($id)->quiz;

        return $this->user()->can('manage', $quiz);
    }

    public function rules(): array
    {
        return [
            'question_text' => ['required', 'string', 'max:5000'],
            'explanation' => ['nullable', 'string', 'max:5000'],
            'options' => ['required', 'array', 'list', 'between:2,6'],
            'options.*.option_text' => ['required', 'string', 'max:500'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $correct = collect($this->input('options'))->filter(fn ($option) => filter_var($option['is_correct'], FILTER_VALIDATE_BOOLEAN));

                if ($correct->count() !== 1) {
                    $validator->errors()->add('options', 'Exactly 1 option must be correct.');
                }
            },
        ];
    }
}
