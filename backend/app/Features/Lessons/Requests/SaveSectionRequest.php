<?php

namespace App\Features\Lessons\Requests;

use App\Models\Course;
use App\Models\CourseSection;
use Illuminate\Foundation\Http\FormRequest;

class SaveSectionRequest extends FormRequest
{
    /** {id} is a course when a section is added, and a section when it is changed. */
    public function authorize(): bool
    {
        $id = $this->route('id');

        return $this->user()->can('manage', $this->isMethod('POST') ? Course::findOrFail($id) : CourseSection::findOrFail($id));
    }

    public function rules(): array
    {
        if ($this->isMethod('POST')) {
            return ['title' => ['required', 'string', 'max:200']];
        }

        // Rename, move, or both.
        return [
            'title' => ['sometimes', 'required_without:position', 'string', 'max:200'],
            'position' => ['required_without:title', 'integer', 'min:1'],
        ];
    }
}
