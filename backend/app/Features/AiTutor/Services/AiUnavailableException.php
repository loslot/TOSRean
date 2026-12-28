<?php

namespace App\Features\AiTutor\Services;

use RuntimeException;

/** Gemini did not give a usable answer. */
class AiUnavailableException extends RuntimeException {}
