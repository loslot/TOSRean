<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;

/** An expected refusal. The website translates errorCode, for example AI_LIMIT. */
class ApiException extends Exception
{
    public function __construct(public readonly int $status, public readonly string $errorCode, string $message)
    {
        parent::__construct($message);
    }

    public function report(): bool
    {
        return true; // Handled: do not write expected refusals to the log.
    }

    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage(), 'code' => $this->errorCode], $this->status);
    }
}
