<?php

namespace App\Features\Lessons\Policies;

use App\Models\CourseSection;
use App\Models\User;

class SectionPolicy
{
    /** The owner of the course is the owner of its sections. A deleted course has no owner. */
    public function manage(User $user, CourseSection $section): bool
    {
        return $section->course !== null && $user->can('manage', $section->course);
    }
}
