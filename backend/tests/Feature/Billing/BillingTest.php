<?php

namespace Tests\Feature\Billing;

use App\Enums\CourseLevel;
use App\Enums\UserRole;
use App\Features\Billing\Services\PlanService;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BillingTest extends TestCase
{
    use RefreshDatabase;

    private User $student;

    private User $admin;

    private Plan $month;

    protected function setUp(): void
    {
        parent::setUp();

        $this->freezeSecond();
        $this->student = User::factory()->create();
        $this->admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $this->month = Plan::where('code', 'PLUS_MONTH')->firstOrFail();
    }

    private function pay(string $reference, ?Plan $plan = null): int
    {
        return $this->actingAs($this->student)
            ->postJson('/api/v1/payments', ['plan_id' => ($plan ?? $this->month)->id, 'bank_reference' => $reference])
            ->assertCreated()->json('data.id');
    }

    private function review(int $id, string $action)
    {
        return $this->actingAs($this->admin)->postJson("/api/v1/admin/payments/$id/$action");
    }

    public function test_guests_see_the_active_plans(): void
    {
        Plan::where('code', 'PLUS_SEMESTER')->update(['is_active' => false]);

        $this->getJson('/api/v1/plans')->assertOk()
            ->assertJsonPath('data.*.code', ['FREE', 'PLUS_MONTH'])
            ->assertJsonPath('data.1.price_khr', 12000);
    }

    public function test_everybody_starts_on_free(): void
    {
        $this->getJson('/api/v1/my/subscription')->assertUnauthorized();

        $this->actingAs($this->student)->getJson('/api/v1/my/subscription')->assertOk()
            ->assertJsonPath('data.plan.code', 'FREE')
            ->assertJsonPath('data.ends_at', null);
        $this->assertSame(5, app(PlanService::class)->dailyAiLimit($this->student->id));
    }

    public function test_the_server_sets_the_price_owner_and_status(): void
    {
        $this->actingAs($this->student)->postJson('/api/v1/payments', [
            'plan_id' => $this->month->id, 'bank_reference' => ' ft 123 ', 'amount_khr' => 1, 'status' => 'CONFIRMED', 'user_id' => $this->admin->id,
        ])->assertCreated()
            ->assertJsonPath('data.amount_khr', 12000)
            ->assertJsonPath('data.bank_reference', 'FT123')
            ->assertJsonPath('data.status', 'PENDING')
            ->assertJsonMissingPath('data.user');

        $this->assertSame($this->student->id, Payment::first()->user_id);
        $this->assertFalse(app(PlanService::class)->hasPlus($this->student->id));
    }

    public function test_a_transaction_number_works_once_even_after_a_rejection(): void
    {
        $this->review($this->pay('FT123'), 'reject')->assertOk();

        $this->actingAs(User::factory()->create())
            ->postJson('/api/v1/payments', ['plan_id' => $this->month->id, 'bank_reference' => 'ft 123'])
            ->assertUnprocessable()->assertJsonValidationErrors('bank_reference');
    }

    public function test_free_hidden_and_unknown_plans_cannot_be_bought(): void
    {
        $this->month->update(['is_active' => false]);
        $free = Plan::where('code', 'FREE')->value('id');
        $this->actingAs($this->student);

        foreach ([$free, $this->month->id, 999] as $id) {
            $this->postJson('/api/v1/payments', ['plan_id' => $id, 'bank_reference' => "REF$id"])
                ->assertUnprocessable()->assertJsonValidationErrors('plan_id');
        }
    }

    public function test_confirming_starts_the_plan_and_it_ends(): void
    {
        $this->review($this->pay('A1'), 'confirm')->assertOk()->assertJsonPath('data.status', 'CONFIRMED');

        $plans = app(PlanService::class);
        $this->assertTrue($plans->canTakeCourse($this->student->id, CourseLevel::ADVANCED));
        $this->assertSame(40, $plans->dailyAiLimit($this->student->id));
        $this->actingAs($this->student)->getJson('/api/v1/my/subscription')
            ->assertJsonPath('data.plan.code', 'PLUS_MONTH')
            ->assertJsonPath('data.ends_at', now()->addDays(30)->toJSON());
        $this->getJson('/api/v1/users/me')->assertJsonPath('data.plan', ['name' => 'Plus Month', 'ends_at' => now()->addDays(30)->toJSON()]);

        $this->travel(30)->days();
        $this->assertFalse($plans->hasPlus($this->student->id));
        $this->getJson('/api/v1/my/subscription')->assertJsonPath('data.plan.code', 'FREE')->assertJsonPath('data.ends_at', null);
    }

    public function test_a_second_payment_extends_the_plan(): void
    {
        $semester = Plan::where('code', 'PLUS_SEMESTER')->firstOrFail();
        $first = $this->pay('A1');
        $second = $this->pay('A2', $semester);
        $this->review($first, 'confirm')->assertOk();
        $this->review($second, 'confirm')->assertOk();

        $end = now()->addDays(180)->toJSON();
        $this->actingAs($this->student)->getJson('/api/v1/my/subscription')
            ->assertJsonPath('data.plan.code', 'PLUS_MONTH')->assertJsonPath('data.ends_at', $end);

        // No gap on the day when the first period ends.
        $this->travel(30)->days();
        $this->getJson('/api/v1/my/subscription')
            ->assertJsonPath('data.plan.code', 'PLUS_SEMESTER')->assertJsonPath('data.ends_at', $end);
    }

    public function test_a_payment_is_reviewed_once(): void
    {
        $id = $this->pay('A1');
        $this->review($id, 'confirm')->assertOk();

        $this->review($id, 'confirm')->assertConflict()->assertJsonPath('code', 'PAYMENT_REVIEWED');
        $this->review($id, 'reject')->assertConflict();
        $this->assertDatabaseCount('subscriptions', 1);
        $this->assertSame($this->admin->id, Payment::first()->reviewed_by);
    }

    public function test_an_admin_cannot_confirm_their_own_payment(): void
    {
        $id = $this->pay('A1');
        $this->student->forceFill(['role' => UserRole::ADMIN])->save();

        $this->actingAs($this->student)->postJson("/api/v1/admin/payments/$id/confirm")->assertForbidden();
        $this->assertDatabaseEmpty('subscriptions');
    }

    public function test_students_see_only_their_payments_and_admins_filter_all(): void
    {
        $this->pay('A1');
        $this->review($this->pay('A2'), 'reject');

        $this->actingAs(User::factory()->create())->getJson('/api/v1/my/payments')->assertOk()->assertJsonCount(0, 'data');
        $this->actingAs($this->student)->getJson('/api/v1/my/payments')->assertJsonPath('data.*.bank_reference', ['A2', 'A1']);
        $this->actingAs($this->admin)->getJson('/api/v1/admin/payments?status=PENDING')->assertOk()
            ->assertJsonPath('data.*.bank_reference', ['A1'])
            ->assertJsonPath('data.0.user.email', $this->student->email)
            ->assertJsonPath('meta.total', 1);
        $this->getJson('/api/v1/admin/payments?status=PAID')->assertUnprocessable();
    }

    public function test_only_admins_review_and_only_students_pay(): void
    {
        $id = $this->pay('A1');

        foreach ([UserRole::STUDENT, UserRole::INSTRUCTOR] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            $this->getJson('/api/v1/admin/payments')->assertForbidden();
            $this->postJson("/api/v1/admin/payments/$id/confirm")->assertForbidden();
            $this->postJson("/api/v1/admin/payments/$id/reject")->assertForbidden();
        }

        $this->postJson('/api/v1/payments', ['plan_id' => $this->month->id, 'bank_reference' => 'A2'])->assertForbidden();
    }
}
