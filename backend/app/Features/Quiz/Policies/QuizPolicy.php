<?php

namespace App\Features\Quiz\Policies;

use App\Models\Quiz;
use App\Models\User;

class QuizPolicy
{
    /** The owner of the course is the owner of its quiz. */
    public function manage(User $user, Quiz $quiz): bool
    {
        return $quiz->course !== null && $user->can('manage', $quiz->course);
    }
}
