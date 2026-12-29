<?php

namespace App\Features\Auth\Services;

use Exception;

/** Keycloak accepted the password, but TOSRean does not let this person in. */
class LoginRefusedException extends Exception
{
    public const ADULT_REQUIRED = 'adult_required';

    public const BLOCKED = 'blocked';

    public const EMAIL_TAKEN = 'email_taken';

    public function __construct(public readonly string $reason)
    {
        parent::__construct("Login refused: {$reason}");
    }
}
