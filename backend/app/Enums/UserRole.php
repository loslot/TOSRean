<?php

namespace App\Enums;

enum UserRole: string
{
    case STUDENT = 'STUDENT';
    case INSTRUCTOR = 'INSTRUCTOR';
    case ADMIN = 'ADMIN';
}
