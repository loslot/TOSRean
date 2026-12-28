<?php

namespace App\Features\Courses\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadThumbnailRequest extends FormRequest
{
    public function authorize(): bool
    {
        // TODO
        return false;
    }

    public function rules(): array
    {
        // TODO
        return [];
    }
}
