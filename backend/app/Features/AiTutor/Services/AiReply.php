<?php

namespace App\Features\AiTutor\Services;

final readonly class AiReply
{
    public function __construct(
        public string $text,
        public int $inputTokens = 0,
        public int $outputTokens = 0,
    ) {}
}
