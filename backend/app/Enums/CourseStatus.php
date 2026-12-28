<?php

namespace App\Enums;

enum CourseStatus: string
{
    case DRAFT = 'DRAFT';
    case PENDING = 'PENDING';
    case PUBLISHED = 'PUBLISHED';
    case REJECTED = 'REJECTED';
}
