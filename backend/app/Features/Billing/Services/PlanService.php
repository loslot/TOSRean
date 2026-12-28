<?php

namespace App\Features\Billing\Services;

class PlanService
{
    /** AI answers per day on the FREE plan. */
    public const FREE_AI_DAILY_LIMIT = 5;

    /** TODO (Billing): return the limit of the user's active plan. */
    public function dailyAiLimit(int $userId): int
    {
        return self::FREE_AI_DAILY_LIMIT;
    }
}
