<?php

namespace App\Features\Users\Controllers;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Features\Users\Requests\UpdateUserRequest;
use App\Features\Users\Resources\UserResource;
use App\Features\Users\Services\UserService;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function __construct(private readonly UserService $users) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'role' => ['nullable', Rule::enum(UserRole::class)],
            'status' => ['nullable', Rule::enum(UserStatus::class)],
            'q' => ['nullable', 'string', 'max:200'],
        ]);

        return UserResource::collection($this->users->list($filters));
    }

    public function update(UpdateUserRequest $request, int $id): UserResource
    {
        return new UserResource($this->users->updateAccess(User::findOrFail($id), $request->validated()));
    }
}
