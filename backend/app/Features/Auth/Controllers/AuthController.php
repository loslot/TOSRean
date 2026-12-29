<?php

namespace App\Features\Auth\Controllers;

use App\Features\Auth\Services\AuthService;
use App\Features\Auth\Services\LoginRefusedException;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Throwable;

/** Keycloak checks the password. This starts and ends the Laravel session. */
class AuthController extends Controller
{
    private const ADULT = 'auth.adult_confirmed';

    private const HAS_ACCOUNT = 'auth.has_keycloak_account';

    private const REFRESH_TOKEN = 'auth.refresh_token';

    public function __construct(private readonly AuthService $auth) {}

    /** Opens the login page of Keycloak, or its register page with ?register=1. */
    public function redirect(Request $request): RedirectResponse
    {
        $isRegister = $request->boolean('register');
        $isAdult = $isRegister && $request->boolean('is_adult_confirmed');

        if ($isRegister && ! $isAdult) {
            return $this->toWebsite('/register', ['error' => LoginRefusedException::ADULT_REQUIRED]);
        }

        $request->session()->put(self::ADULT, $isAdult);

        // Someone who was sent back only to confirm their age already has a Keycloak account.
        $hasAccount = $request->session()->pull(self::HAS_ACCOUNT, false);

        return $this->auth->provider()
            ->with([...$this->language($request), ...($isRegister && ! $hasAccount ? ['prompt' => 'create'] : [])])
            ->redirect();
    }

    /** Keycloak sends the browser here after login, register and change password. */
    public function callback(Request $request): RedirectResponse
    {
        $isAdult = (bool) $request->session()->pull(self::ADULT, false);

        try {
            $keycloakUser = $this->auth->provider()->user();
            $user = $this->auth->userFor($keycloakUser, $isAdult);
        } catch (LoginRefusedException $refusal) {
            $needsAge = $refusal->reason === LoginRefusedException::ADULT_REQUIRED;
            $request->session()->put(self::HAS_ACCOUNT, $needsAge);

            return $this->toWebsite($needsAge ? '/register' : '/login', ['error' => $refusal->reason]);
        } catch (Throwable $error) {
            report($error);

            return $this->toWebsite('/login', ['error' => 'failed']);
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();
        $request->session()->put(self::REFRESH_TOKEN, encrypt($keycloakUser->refreshToken));

        return match ($request->query('kc_action_status')) {
            null => $this->toWebsite('/'),
            'success' => $this->toWebsite('/profile', ['password' => 'changed']),
            default => $this->toWebsite('/profile'),
        };
    }

    /** Keycloak asks for the current password first, then for the new one. */
    public function changePassword(Request $request): RedirectResponse
    {
        $user = $request->user('web');

        if (! $user) {
            return $this->toWebsite('/login');
        }

        return $this->auth->provider()
            ->with([...$this->language($request), 'kc_action' => 'UPDATE_PASSWORD', 'prompt' => 'login', 'login_hint' => $user->email])
            ->redirect();
    }

    /** Who is logged in, for the header of the website. Guests get null, not an error. */
    public function session(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->user('sanctum')?->only(['full_name', 'role'])]);
    }

    public function logout(Request $request): Response
    {
        $refreshToken = $request->session()->get(self::REFRESH_TOKEN);

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($refreshToken) {
            $this->auth->endKeycloakSession(decrypt($refreshToken));
        }

        return response()->noContent();
    }

    /** Keycloak opens in the language of the website, from ?locale=. */
    private function language(Request $request): array
    {
        $locale = $request->query('locale');

        return in_array($locale, ['km', 'en'], true) ? ['ui_locales' => $locale] : [];
    }

    private function toWebsite(string $path, array $query = []): RedirectResponse
    {
        $url = rtrim(config('app.frontend_url'), '/').$path;

        return redirect()->away($query ? $url.'?'.http_build_query($query) : $url);
    }
}
