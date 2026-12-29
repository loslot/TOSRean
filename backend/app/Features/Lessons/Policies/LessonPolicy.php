<?php

namespace App\Features\Lessons\Policies;

use App\Models\Lesson;
use App\Models\User;

class LessonPolicy
{
    public function manage(User $user, Lesson $lesson): bool
    {
        return $user->can('manage', $lesson->section);
    }
}
