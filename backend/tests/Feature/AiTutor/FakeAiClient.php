<?php

namespace Tests\Feature\AiTutor;

use App\Features\AiTutor\Services\AiClient;
use App\Features\AiTutor\Services\AiReply;
use App\Features\AiTutor\Services\AiUnavailableException;

class FakeAiClient implements AiClient
{
    public string $text = 'Think about the total.';

    public bool $fails = false;

    /** @var list<array{instruction: string, input: string, schema: ?array}> */
    public array $calls = [];

    public function generate(string $instruction, string $input, ?array $schema = null): AiReply
    {
        $this->calls[] = compact('instruction', 'input', 'schema');

        return $this->fails ? throw new AiUnavailableException('down') : new AiReply($this->text, 100, 20);
    }
}
