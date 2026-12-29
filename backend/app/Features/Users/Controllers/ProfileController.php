<?php

namespace App\Features\Users\Controllers;

use App\Features\Users\Requests\UpdateProfileRequest;
use App\Features\Users\Resources\UserResource;
use App\Features\Users\Services\UserService;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __construct(private readonly UserService $users) {}

    public function show(Request $request): UserResource
    {
        return $this->me($request->user());
    }

    public function update(UpdateProfileRequest $request): UserResource
    {
        return $this->me($this->users->updateProfile($request->user(), $request->validated()));
    }

    private function me(User $user): UserResource
    {
        return (new UserResource($user))->withPlan($this->users->currentPlan($user));
    }
}
