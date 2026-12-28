<?php

namespace App\Features\Lessons\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveSectionRequest extends FormRequest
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
