<?php

namespace App\Features\Courses\Requests;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;

class UploadThumbnailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('manage', Course::findOrFail($this->route('id')));
    }

    public function rules(): array
    {
        return [
            // SVG is not allowed because it can contain scripts.
            'thumbnail' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
