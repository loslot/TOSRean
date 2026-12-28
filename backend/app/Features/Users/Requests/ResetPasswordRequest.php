<?php

namespace App\Features\Users\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ResetPasswordRequest extends FormRequest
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
