<?php

namespace App\Enums;

enum CourseLevel: string
{
    case BEGINNER = 'BEGINNER';
    case INTERMEDIATE = 'INTERMEDIATE';
    case ADVANCED = 'ADVANCED';

    /** Beginner courses are free. Other courses need a Plus plan. */
    public function requiresPlus(): bool
    {
        return $this !== self::BEGINNER;
    }
}
