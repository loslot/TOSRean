<?php

namespace App\Features\Courses\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    /** Only the instructor who created the course may open or change it. */
    public function manage(User $user, Course $course): bool
    {
        return $course->instructor_id === $user->id;
    }
}
