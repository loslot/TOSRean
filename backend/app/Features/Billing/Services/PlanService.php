<?php

namespace App\Features\Billing\Services;

use App\Enums\CourseLevel;
use App\Models\Plan;
use App\Models\Subscription;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class PlanService
{
    /** @return Collection<int, Plan> */
    public function list(): Collection
    {
        return Plan::where('is_active', true)->orderBy('price_khr')->get();
    }

    /**
     * The plan of today. A plan that was extended ends when the last paid period ends.
     *
     * @return array{plan: Plan, ends_at: ?Carbon}
     */
    public function current(int $userId): array
    {
        $active = $this->active($userId);

        return [
            'plan' => $active?->plan ?? Plan::where('code', Plan::FREE)->firstOrFail(),
            'ends_at' => $active ? $this->lastSubscription($userId)->ends_at : null,
        ];
    }

    /** AI answers per day. */
    public function dailyAiLimit(int $userId): int
    {
        return $this->current($userId)['plan']->ai_daily_limit;
    }

    /** Only paid plans have a subscription. */
    public function hasPlus(int $userId): bool
    {
        return $this->active($userId) !== null;
    }

    public function canTakeCourse(int $userId, CourseLevel $level): bool
    {
        return ! $level->requiresPlus() || $this->hasPlus($userId);
    }

    public function lastSubscription(int $userId): ?Subscription
    {
        return Subscription::where('user_id', $userId)->orderByDesc('ends_at')->first();
    }

    private function active(int $userId): ?Subscription
    {
        return Subscription::query()
            ->where('user_id', $userId)
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now())
            ->with('plan')
            ->first();
    }
}
