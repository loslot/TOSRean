<?php

namespace App\Features\AiTutor\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Laravel's max rule counts characters, but one Khmer character is 3 bytes. */
class MaxBytes implements ValidationRule
{
    public const CODE = 20 * 1024;

    public function __construct(private readonly int $bytes = self::CODE) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (is_string($value) && strlen($value) > $this->bytes) {
            $fail('The :attribute is too long.');
        }
    }
}
