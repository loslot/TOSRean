<?php

namespace App\Features\Billing\Policies;

use App\Enums\UserRole;
use App\Models\Payment;
use App\Models\User;

class PaymentPolicy
{
    /** Never your own payment: a student can become an admin later. */
    public function review(User $admin, Payment $payment): bool
    {
        return $admin->role === UserRole::ADMIN && $payment->user_id !== $admin->id;
    }
}
