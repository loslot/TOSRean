<?php

namespace App\Features\Users\Policies;

use App\Enums\UserRole;
use App\Models\User;

class UserPolicy
{
    /**
     * Change the role or status of an account.
     * Never your own: an admin could lock everybody out.
     */
    public function manage(User $admin, User $user): bool
    {
        return $admin->role === UserRole::ADMIN && $admin->id !== $user->id;
    }
}
