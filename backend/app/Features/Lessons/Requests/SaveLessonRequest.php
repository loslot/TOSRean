<?php

namespace App\Features\Lessons\Requests;

use App\Enums\LessonType;
use App\Features\Lessons\Rules\YouTubeLink;
use App\Models\CourseSection;
use App\Models\Lesson;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveLessonRequest extends FormRequest
{
    /** {id} is a section when a lesson is added, and a lesson when it is changed. */
    public function authorize(): bool
    {
        $id = $this->route('id');

        return $this->user()->can('manage', $this->isMethod('POST') ? CourseSection::findOrFail($id) : Lesson::findOrFail($id));
    }

    /** A change either moves the lesson inside its section, or saves all its fields. */
    public function rules(): array
    {
        if ($this->isMethod('PUT') && $this->has('position')) {
            return ['position' => ['required', 'integer', 'min:1']];
        }

        return [
            'title' => ['required', 'string', 'max:200'],
            // Courses have only video lessons. Practice is in the playground and the quiz.
            'type' => ['required', Rule::in([LessonType::VIDEO->value])],
            'video_url' => ['required', 'string', 'max:255', new YouTubeLink],
            'content' => ['nullable', 'string', 'max:10000'],
            'duration_minutes' => ['nullable', 'integer', 'between:1,999'],
            'is_preview' => ['required', 'boolean'],
        ];
    }
}
