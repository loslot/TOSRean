<?php

namespace App\Features\AiTutor\Services;

/** Tests use a fake one, so they need no internet and use no quota. */
interface AiClient
{
    /**
     * @param  array<string, mixed>|null  $schema  JSON Schema when the answer must be JSON
     *
     * @throws AiUnavailableException
     */
    public function generate(string $instruction, string $input, ?array $schema = null): AiReply;
}
