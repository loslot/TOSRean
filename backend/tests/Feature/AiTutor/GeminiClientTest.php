<?php

namespace Tests\Feature\AiTutor;

use App\Features\AiTutor\Services\AiUnavailableException;
use App\Features\AiTutor\Services\GeminiClient;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GeminiClientTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['services.gemini' => ['key' => 'test-key', 'model' => 'test-model']]);
        Http::preventStrayRequests();
    }

    private function answer(string $status = 'completed'): array
    {
        return [
            'status' => $status,
            'steps' => [
                ['type' => 'thought', 'summary' => []],
                ['type' => 'model_output', 'content' => [['type' => 'text', 'text' => 'Hello']]],
            ],
            'usage' => ['total_input_tokens' => 7, 'total_output_tokens' => 23, 'total_thought_tokens' => 49],
        ];
    }

    public function test_it_reads_the_text_and_tokens(): void
    {
        Http::fake(['*' => Http::response($this->answer())]);

        $reply = (new GeminiClient)->generate('rules', 'input', ['type' => 'object']);

        $this->assertSame(['Hello', 7, 72], [$reply->text, $reply->inputTokens, $reply->outputTokens]);
        Http::assertSent(fn (Request $request) => $request->hasHeader('x-goog-api-key', 'test-key')
            && $request['model'] === 'test-model'
            && $request['system_instruction'] === 'rules'
            && $request['store'] === false
            && $request['response_format']['mime_type'] === 'application/json');
    }

    public function test_errors_and_cut_answers_are_unavailable(): void
    {
        foreach ([Http::response([], 500), Http::response($this->answer('incomplete')), Http::failedConnection()] as $response) {
            Http::swap(new Factory);
            Http::fake(['*' => $response]);

            try {
                (new GeminiClient)->generate('rules', 'input');
                $this->fail('Expected AiUnavailableException.');
            } catch (AiUnavailableException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function test_no_key_makes_no_request(): void
    {
        config(['services.gemini.key' => null]);
        $this->expectException(AiUnavailableException::class);

        (new GeminiClient)->generate('rules', 'input');
    }
}
