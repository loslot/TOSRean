<?php

namespace Tests\Feature\Users;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    private const ADMIN_URL = '/api/v1/admin/users';

    private User $admin;

    private User $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['full_name' => 'Admin', 'email' => 'admin@example.com', 'role' => UserRole::ADMIN]);
        $this->student = User::factory()->create(['full_name' => 'សុខា Sokha', 'email' => 'sokha@example.com']);
    }

    public function test_me_shows_my_profile_and_plan_but_no_secrets(): void
    {
        $data = $this->actingAs($this->student)->getJson('/api/v1/users/me')->assertOk()
            ->assertJsonPath('data.email', 'sokha@example.com')
            ->assertJsonPath('data.role', 'STUDENT')
            ->assertJsonPath('data.plan', ['name' => 'Free', 'ends_at' => null])
            ->json('data');

        $this->assertArrayNotHasKey('password', $data);
        $this->assertArrayNotHasKey('remember_token', $data);
    }

    public function test_me_needs_an_active_login(): void
    {
        $this->getJson('/api/v1/users/me')->assertUnauthorized();

        $this->student->forceFill(['status' => UserStatus::BLOCKED])->save();
        $this->actingAs($this->student)->getJson('/api/v1/users/me')->assertForbidden();
    }

    public function test_user_updates_the_profile_but_not_the_role_status_or_email(): void
    {
        $this->actingAs($this->student)->patchJson('/api/v1/users/me', [
            'full_name' => 'Chan Sokha', 'phone_number' => '012 345 678', 'bio' => '', 'locale' => 'km',
            'role' => 'ADMIN', 'status' => 'BLOCKED', 'email' => 'other@example.com',
        ])->assertOk()
            ->assertJsonPath('data.full_name', 'Chan Sokha')
            ->assertJsonPath('data.bio', null)
            ->assertJsonPath('data.plan.name', 'Free');

        $user = $this->student->fresh();
        $this->assertSame(['km', UserRole::STUDENT, UserStatus::ACTIVE, 'sokha@example.com'], [$user->locale, $user->role, $user->status, $user->email]);
    }

    public function test_profile_validates_input(): void
    {
        $this->actingAs($this->student)
            ->patchJson('/api/v1/users/me', ['full_name' => ' ', 'phone_number' => str_repeat('1', 21), 'bio' => str_repeat('a', 1001), 'locale' => 'fr'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['full_name', 'phone_number', 'bio', 'locale']);
    }

    public function test_only_admins_reach_the_admin_routes(): void
    {
        $id = $this->student->id;
        $calls = [['GET', ''], ['PATCH', "/$id"]];

        foreach ($calls as [$method, $path]) {
            $this->json($method, self::ADMIN_URL.$path)->assertUnauthorized();
        }

        foreach ([UserRole::STUDENT, UserRole::INSTRUCTOR] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            foreach ($calls as [$method, $path]) {
                $this->json($method, self::ADMIN_URL.$path)->assertForbidden();
            }
        }
    }

    public function test_admin_filters_and_searches_users(): void
    {
        User::factory()->create(['full_name' => 'Dara', 'email' => 'dara@example.com', 'status' => UserStatus::BLOCKED]);
        $this->actingAs($this->admin);

        $emails = fn (array $query) => $this->getJson(self::ADMIN_URL.'?'.http_build_query($query))->assertOk()->json('data.*.email');

        $this->assertCount(3, $emails([]));
        $this->assertSame(['admin@example.com'], $emails(['role' => 'ADMIN']));
        $this->assertSame(['dara@example.com'], $emails(['status' => 'BLOCKED']));
        $this->assertSame(['sokha@example.com'], $emails(['q' => 'SOKHA']));
        $this->assertSame(['sokha@example.com'], $emails(['q' => 'សុខា']));
        // The search must not cancel the other filters.
        $this->assertSame([], $emails(['q' => 'sokha', 'role' => 'ADMIN']));
        $this->getJson(self::ADMIN_URL.'?role=KING')->assertUnprocessable();
    }

    public function test_the_list_has_12_users_per_page(): void
    {
        User::factory()->count(12)->create();

        $this->actingAs($this->admin)->getJson(self::ADMIN_URL.'?page=2')->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.total', 14);
    }

    public function test_admin_changes_the_role_and_blocks(): void
    {
        $url = self::ADMIN_URL.'/'.$this->student->id;
        $this->actingAs($this->admin);

        $this->patchJson($url, ['role' => 'INSTRUCTOR'])->assertOk()->assertJsonPath('data.role', 'INSTRUCTOR')->assertJsonPath('data.status', 'ACTIVE');
        $this->patchJson($url, ['status' => 'BLOCKED'])->assertOk()->assertJsonPath('data.role', 'INSTRUCTOR')->assertJsonPath('data.status', 'BLOCKED');
        $this->patchJson($url, [])->assertUnprocessable();
        $this->patchJson($url, ['role' => 'KING'])->assertUnprocessable();
        $this->patchJson(self::ADMIN_URL.'/999', ['role' => 'ADMIN'])->assertNotFound();
    }

    public function test_admins_cannot_change_their_own_account_here(): void
    {
        $url = self::ADMIN_URL.'/'.$this->admin->id;
        $this->actingAs($this->admin);

        $this->patchJson($url, ['status' => 'BLOCKED'])->assertForbidden();
        $this->patchJson($url, ['role' => 'STUDENT'])->assertForbidden();
        $this->assertSame([UserStatus::ACTIVE, UserRole::ADMIN], [$this->admin->fresh()->status, $this->admin->fresh()->role]);
    }
}
