<?php

namespace App\Features\Users\Requests;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('manage', User::findOrFail($this->route('id')));
    }

    public function rules(): array
    {
        return [
            'role' => ['required_without:status', Rule::enum(UserRole::class)],
            'status' => ['required_without:role', Rule::enum(UserStatus::class)],
        ];
    }
}
