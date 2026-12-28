<?php

namespace App\Enums;

enum AiMessageType: string
{
    case ASK = 'ASK';
    case HINT = 'HINT';
    case FIX = 'FIX';
    case FEEDBACK = 'FEEDBACK';
}
