<?php

namespace App\Features\Auth\Services;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\AbstractProvider;
use Laravel\Socialite\Two\User as KeycloakUser;
use Throwable;

class AuthService
{
    public function provider(): AbstractProvider
    {
        return Socialite::driver('keycloak')->enablePKCE();
    }

    /**
     * The TOSRean user of a Keycloak account. The first login creates a student.
     *
     * @throws LoginRefusedException
     */
    public function userFor(KeycloakUser $keycloakUser, bool $isAdult): User
    {
        $user = User::where('keycloak_id', $keycloakUser->getId())->first()
            ?? $this->linkByEmail($keycloakUser)
            ?? $this->createStudent($keycloakUser, $isAdult);

        if ($user->status !== UserStatus::ACTIVE) {
            throw new LoginRefusedException(LoginRefusedException::BLOCKED);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        return $user;
    }

    /** Ends the Keycloak login too, or the next click on "Log in" would not ask for a password. */
    public function endKeycloakSession(string $refreshToken): void
    {
        $config = config('services.keycloak');

        try {
            Http::asForm()->timeout(5)->post(
                rtrim($config['base_url'], '/')."/realms/{$config['realms']}/protocol/openid-connect/logout",
                [
                    'client_id' => $config['client_id'],
                    'client_secret' => $config['client_secret'],
                    'refresh_token' => $refreshToken,
                ],
            )->throw();
        } catch (Throwable $error) {
            report($error); // The TOSRean session has already ended.
        }
    }

    /** Connects an account that existed before Keycloak. */
    private function linkByEmail(KeycloakUser $keycloakUser): ?User
    {
        $user = User::whereRaw('lower(email) = ?', [Str::lower($keycloakUser->getEmail())])->first();

        if (! $user) {
            return null;
        }

        // Without a verified email, anyone could register with an admin's address and take the account.
        if ($user->keycloak_id !== null || ! $this->isEmailVerified($keycloakUser)) {
            throw new LoginRefusedException(LoginRefusedException::EMAIL_TAKEN);
        }

        return $user->forceFill(['keycloak_id' => $keycloakUser->getId()]);
    }

    private function createStudent(KeycloakUser $keycloakUser, bool $isAdult): User
    {
        if (! $isAdult) {
            throw new LoginRefusedException(LoginRefusedException::ADULT_REQUIRED);
        }

        $phone = $keycloakUser->getRaw()['phone_number'] ?? null;

        // The role never comes from Keycloak: an admin changes it in TOSRean.
        return (new User)->forceFill([
            'keycloak_id' => $keycloakUser->getId(),
            'full_name' => Str::substr($keycloakUser->getName() ?: $keycloakUser->getEmail(), 0, 150),
            'email' => Str::lower($keycloakUser->getEmail()),
            'email_verified_at' => $this->isEmailVerified($keycloakUser) ? now() : null,
            'phone_number' => $phone ? Str::substr($phone, 0, 20) : null,
            'password' => Str::random(64), // Never used: Keycloak keeps the real password.
            'role' => UserRole::STUDENT,
            'status' => UserStatus::ACTIVE,
            'is_adult_confirmed' => true,
        ]);
    }

    private function isEmailVerified(KeycloakUser $keycloakUser): bool
    {
        return ($keycloakUser->getRaw()['email_verified'] ?? false) === true;
    }
}
