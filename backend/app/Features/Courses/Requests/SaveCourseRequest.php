<?php

namespace App\Features\Courses\Requests;

use App\Enums\CourseLevel;
use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        $id = $this->route('id');

        return $id === null || $this->user()->can('manage', Course::findOrFail($id));
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->where('is_active', true)],
            'short_description' => ['required', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:10000'],
            'level' => ['required', Rule::enum(CourseLevel::class)],
            'language' => ['required', Rule::in(['km', 'en'])],
        ];
    }
}
