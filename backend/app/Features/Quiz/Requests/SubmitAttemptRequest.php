<?php

namespace App\Features\Quiz\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitAttemptRequest extends FormRequest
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
