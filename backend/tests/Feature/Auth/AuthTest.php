<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Laravel\Socialite\Two\User as KeycloakUser;
use Mockery;
use SocialiteProviders\Keycloak\Provider;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/auth';

    private const SITE = 'http://localhost:3000';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'app.frontend_url' => self::SITE,
            'services.keycloak.base_url' => 'http://keycloak.test',
            'services.keycloak.client_secret' => 'test-secret',
        ]);
    }

    /** Comes back from Keycloak with this account. */
    private function comeBack(array $account = [], bool $isAdult = false, string $query = ''): TestResponse
    {
        $raw = ['sub' => 'kc-1', 'name' => 'Sok Dara', 'email' => 'dara@example.com', 'email_verified' => true, ...$account];
        $keycloakUser = (new KeycloakUser)->setRaw($raw)
            ->map(['id' => $raw['sub'], 'name' => $raw['name'], 'email' => $raw['email']])
            ->setRefreshToken('refresh-1');

        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('enablePKCE')->andReturnSelf();
        $provider->shouldReceive('user')->andReturn($keycloakUser);
        Socialite::shouldReceive('driver')->with('keycloak')->andReturn($provider);

        return $this->withSession(['auth.adult_confirmed' => $isAdult])->get(self::URL.'/callback'.$query);
    }

    private function location(TestResponse $response): array
    {
        parse_str(parse_url($response->assertRedirect()->headers->get('Location'), PHP_URL_QUERY), $query);

        return $query;
    }

    public function test_login_opens_keycloak_with_state_and_pkce(): void
    {
        $response = $this->get(self::URL.'/redirect');
        $query = $this->location($response);

        $this->assertStringStartsWith('http://keycloak.test/realms/tosrean/protocol/openid-connect/auth?', $response->headers->get('Location'));
        $this->assertSame('S256', $query['code_challenge_method']);
        $this->assertNotEmpty($query['state']);
        $this->assertArrayNotHasKey('prompt', $query);
    }

    public function test_keycloak_opens_in_the_language_of_the_website(): void
    {
        $this->assertSame('km', $this->location($this->get(self::URL.'/redirect?locale=km'))['ui_locales']);
        $this->assertArrayNotHasKey('ui_locales', $this->location($this->get(self::URL.'/redirect?locale=xx')));
    }

    public function test_register_needs_the_adult_confirmation(): void
    {
        $this->get(self::URL.'/redirect?register=1')->assertRedirect(self::SITE.'/register?error=adult_required');

        $response = $this->get(self::URL.'/redirect?register=1&is_adult_confirmed=1');
        $this->assertSame('create', $this->location($response)['prompt']);
    }

    public function test_first_login_creates_a_student(): void
    {
        $this->comeBack(['phone_number' => '012345678', 'role' => 'ADMIN'], isAdult: true)->assertRedirect(self::SITE.'/');

        $user = User::sole();
        $this->assertAuthenticatedAs($user, 'web');
        $this->assertSame('kc-1', $user->keycloak_id);
        $this->assertSame('Sok Dara', $user->full_name);
        $this->assertSame('012345678', $user->phone_number);
        $this->assertSame(UserRole::STUDENT, $user->role);
        $this->assertTrue($user->is_adult_confirmed);
        $this->assertNotNull($user->last_login_at);
    }

    public function test_new_account_without_the_adult_confirmation_is_refused(): void
    {
        $this->comeBack()->assertRedirect(self::SITE.'/register?error=adult_required');

        $this->assertGuest('web');
        $this->assertDatabaseEmpty('users');
    }

    public function test_after_the_age_refusal_keycloak_does_not_ask_to_register_again(): void
    {
        $response = $this->withSession(['auth.has_keycloak_account' => true])->get(self::URL.'/redirect?register=1&is_adult_confirmed=1');

        $this->assertArrayNotHasKey('prompt', $this->location($response));
    }

    public function test_second_login_uses_the_same_user(): void
    {
        $user = User::factory()->create(['full_name' => 'My Name'])->forceFill(['keycloak_id' => 'kc-1']);
        $user->save();

        $this->comeBack()->assertRedirect(self::SITE.'/');

        $this->assertAuthenticatedAs($user, 'web');
        $this->assertSame('My Name', User::sole()->full_name);
    }

    public function test_old_account_is_linked_by_verified_email_and_keeps_its_role(): void
    {
        User::factory()->create(['email' => 'Dara@example.com', 'role' => UserRole::INSTRUCTOR]);

        $this->comeBack()->assertRedirect(self::SITE.'/');

        $this->assertSame('kc-1', User::sole()->keycloak_id);
        $this->assertSame(UserRole::INSTRUCTOR, User::sole()->role);
    }

    public function test_unverified_email_cannot_take_an_old_account(): void
    {
        User::factory()->create(['email' => 'dara@example.com', 'role' => UserRole::ADMIN]);

        $this->comeBack(['email_verified' => false], isAdult: true)->assertRedirect(self::SITE.'/login?error=email_taken');

        $this->assertGuest('web');
        $this->assertNull(User::sole()->keycloak_id);
    }

    public function test_second_keycloak_account_cannot_take_a_linked_account(): void
    {
        User::factory()->create(['email' => 'dara@example.com'])->forceFill(['keycloak_id' => 'kc-other'])->save();

        $this->comeBack()->assertRedirect(self::SITE.'/login?error=email_taken');
        $this->assertGuest('web');
    }

    public function test_blocked_user_is_refused(): void
    {
        User::factory()->create(['email' => 'dara@example.com', 'status' => UserStatus::BLOCKED]);

        $this->comeBack()->assertRedirect(self::SITE.'/login?error=blocked');
        $this->assertGuest('web');
    }

    public function test_wrong_state_is_refused(): void
    {
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('enablePKCE')->andReturnSelf();
        $provider->shouldReceive('user')->andThrow(new InvalidStateException);
        Socialite::shouldReceive('driver')->andReturn($provider);

        $this->get(self::URL.'/callback?code=x&state=wrong')->assertRedirect(self::SITE.'/login?error=failed');
        $this->assertGuest('web');
    }

    public function test_change_password_asks_for_the_current_password_in_keycloak(): void
    {
        $this->get(self::URL.'/change-password')->assertRedirect(self::SITE.'/login');

        $query = $this->location($this->actingAs(User::factory()->create(), 'web')->get(self::URL.'/change-password'));
        $this->assertSame('UPDATE_PASSWORD', $query['kc_action']);
        $this->assertSame('login', $query['prompt']);
    }

    public function test_after_changing_the_password_the_profile_opens(): void
    {
        $this->comeBack(isAdult: true, query: '?kc_action_status=success')->assertRedirect(self::SITE.'/profile?password=changed');
    }

    public function test_logout_ends_both_sessions(): void
    {
        Http::fake(['keycloak.test/*' => Http::response(null, 204)]);

        $this->comeBack(isAdult: true);
        $this->withHeader('Origin', self::SITE)->postJson(self::URL.'/logout')->assertNoContent();

        $this->assertGuest('web');
        Http::assertSent(fn ($request) => $request->url() === 'http://keycloak.test/realms/tosrean/protocol/openid-connect/logout'
            && $request['refresh_token'] === 'refresh-1');
    }

    public function test_logout_works_when_keycloak_is_down(): void
    {
        Http::fake(['keycloak.test/*' => Http::response(null, 500)]);

        $this->comeBack(isAdult: true);
        $this->withHeader('Origin', self::SITE)->postJson(self::URL.'/logout')->assertNoContent();
        $this->assertGuest('web');
    }

    public function test_session_shows_who_is_logged_in(): void
    {
        $this->getJson(self::URL.'/session')->assertOk()->assertExactJson(['data' => null]);

        $user = User::factory()->create(['full_name' => 'Sok Dara']);
        $this->actingAs($user)->getJson(self::URL.'/session')
            ->assertOk()
            ->assertExactJson(['data' => ['full_name' => 'Sok Dara', 'role' => 'STUDENT']]);
    }

    public function test_logout_needs_a_login(): void
    {
        $this->postJson(self::URL.'/logout')->assertUnauthorized();
    }
}
