<?php

namespace App\Features\AiTutor\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

/** The only class that talks to Gemini (Interactions API). */
class GeminiClient implements AiClient
{
    private const URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';

    private const TIMEOUT_SECONDS = 20;

    public function generate(string $instruction, string $input, ?array $schema = null): AiReply
    {
        $key = config('services.gemini.key');

        if (! $key) {
            throw new AiUnavailableException('GEMINI_API_KEY is not set.');
        }

        $body = [
            'model' => config('services.gemini.model'),
            'system_instruction' => $instruction,
            'input' => $input,
            'store' => false, // Google keeps interactions by default.
            'generation_config' => ['thinking_level' => 'low', 'max_output_tokens' => 8192],
        ];

        if ($schema) {
            $body['response_format'] = ['type' => 'text', 'mime_type' => 'application/json', 'schema' => $schema];
        }

        try {
            $response = Http::withHeaders(['x-goog-api-key' => $key])
                ->timeout(self::TIMEOUT_SECONDS)
                ->post(self::URL, $body);
        } catch (ConnectionException) {
            throw new AiUnavailableException('Could not connect to Gemini.');
        }

        if ($response->failed()) {
            throw new AiUnavailableException("Gemini answered {$response->status()}: ".$response->json('error.message'));
        }

        $text = collect($response->json('steps'))
            ->where('type', 'model_output')
            ->flatMap(fn (array $step) => $step['content'] ?? [])
            ->where('type', 'text')
            ->pluck('text')
            ->implode('');

        if ($response->json('status') !== 'completed' || trim($text) === '') {
            throw new AiUnavailableException('Gemini gave no complete answer. Status: '.$response->json('status'));
        }

        return new AiReply(
            trim($text),
            (int) $response->json('usage.total_input_tokens'),
            // Google charges thinking tokens as output.
            (int) $response->json('usage.total_output_tokens') + (int) $response->json('usage.total_thought_tokens'),
        );
    }
}
