<?php

namespace App\Features\Users\Services;

use App\Features\Billing\Services\PlanService;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/** Accounts are created by the first login (see Auth), and Keycloak keeps the passwords. */
class UserService
{
    public const PER_PAGE = 12;

    public function __construct(private readonly PlanService $plans) {}

    /** @param array{role?: ?string, status?: ?string, q?: ?string} $filters */
    public function list(array $filters): LengthAwarePaginator
    {
        return User::query()
            ->when($filters['role'] ?? null, fn ($query, $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['q'] ?? null, function ($query, $q) {
                $text = '%'.addcslashes($q, '%_\\').'%';
                $query->where(fn ($query) => $query->whereLike('full_name', $text)->orWhereLike('email', $text));
            })
            ->latest()
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    public function updateProfile(User $user, array $data): User
    {
        $user->update($data);

        return $user;
    }

    /** @param array{role?: string, status?: string} $data */
    public function updateAccess(User $user, array $data): User
    {
        $user->forceFill($data)->save();

        return $user;
    }

    /** @return array{name: string, ends_at: ?string} */
    public function currentPlan(User $user): array
    {
        ['plan' => $plan, 'ends_at' => $endsAt] = $this->plans->current($user->id);

        return ['name' => $plan->name, 'ends_at' => $endsAt?->toJSON()];
    }
}
