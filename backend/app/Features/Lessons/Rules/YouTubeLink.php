<?php

namespace App\Features\Lessons\Rules;

use App\Features\Lessons\Services\YouTubeService;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class YouTubeLink implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || YouTubeService::videoId($value) === null) {
            $fail('Enter a link to a YouTube video.');
        }
    }
}
