<?php

namespace App\Features\Billing\Services;

use App\Enums\CourseLevel;

class PlanService
{
    /** AI answers per day on the FREE plan. */
    public const FREE_AI_DAILY_LIMIT = 5;

    /** TODO (Billing): return the limit of the user's active plan. */
    public function dailyAiLimit(int $userId): int
    {
        return self::FREE_AI_DAILY_LIMIT;
    }

    /** TODO (Billing): return true while the user has an active Plus plan. */
    public function hasPlus(int $userId): bool
    {
        return false;
    }

    public function canTakeCourse(int $userId, CourseLevel $level): bool
    {
        return ! $level->requiresPlus() || $this->hasPlus($userId);
    }
}
