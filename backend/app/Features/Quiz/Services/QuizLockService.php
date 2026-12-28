<?php

namespace App\Features\Quiz\Services;

use App\Models\QuizAttempt;

class QuizLockService
{
    /** Length of one quiz attempt. */
    public const ATTEMPT_MINUTES = 60;

    /** AI is locked while the student has a quiz attempt that is not submitted and not expired. */
    public function isLocked(int $userId): bool
    {
        return QuizAttempt::query()
            ->whereNull('submitted_at')
            ->where('started_at', '>', now()->subMinutes(self::ATTEMPT_MINUTES))
            ->whereHas('enrollment', fn ($query) => $query->where('user_id', $userId))
            ->exists();
    }
}
