<?php

namespace App\Features\Billing\Services;

use App\Enums\PaymentStatus;
use App\Exceptions\ApiException;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public const PER_PAGE = 12;

    public function __construct(private readonly PlanService $plans) {}

    /** The price comes from the plan, never from the student. */
    public function send(User $student, int $planId, string $bankReference): Payment
    {
        $plan = Plan::findOrFail($planId);

        try {
            $payment = Payment::create([
                'user_id' => $student->id,
                'plan_id' => $plan->id,
                'amount_khr' => $plan->price_khr,
                'bank_reference' => $bankReference,
                'status' => PaymentStatus::PENDING,
            ]);
        } catch (UniqueConstraintViolationException) {
            // Two requests with the same number at the same moment.
            throw ValidationException::withMessages(['bank_reference' => 'This transaction number was already used.']);
        }

        return $payment->setRelation('plan', $plan);
    }

    /** @return Collection<int, Payment> */
    public function listForStudent(User $student): Collection
    {
        return Payment::where('user_id', $student->id)->with('plan')->latest()->latest('id')->get();
    }

    public function list(?string $status): LengthAwarePaginator
    {
        return Payment::query()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->with(['plan', 'user'])
            ->latest()
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    /** Starts the plan now, or adds the days after the plan that the student already has. */
    public function confirm(Payment $payment, User $admin): Payment
    {
        return $this->review($payment, $admin, PaymentStatus::CONFIRMED, function (Payment $payment) {
            $end = $this->plans->lastSubscription($payment->user_id)?->ends_at;
            $start = $end?->isFuture() ? $end : now();

            Subscription::create([
                'user_id' => $payment->user_id,
                'plan_id' => $payment->plan_id,
                'payment_id' => $payment->id,
                'starts_at' => $start,
                'ends_at' => $start->copy()->addDays($payment->plan->duration_days),
            ]);
        });
    }

    public function reject(Payment $payment, User $admin): Payment
    {
        return $this->review($payment, $admin, PaymentStatus::REJECTED);
    }

    private function review(Payment $payment, User $admin, PaymentStatus $status, ?callable $callback = null): Payment
    {
        return DB::transaction(function () use ($payment, $admin, $status, $callback) {
            // Locks the student, so two payments confirmed at once do not start on the same day.
            User::lockForUpdate()->findOrFail($payment->user_id);
            $locked = Payment::lockForUpdate()->with(['plan', 'user'])->findOrFail($payment->id);

            if ($locked->status !== PaymentStatus::PENDING) {
                throw new ApiException(409, 'PAYMENT_REVIEWED', 'This payment was already checked.');
            }

            $locked->update(['status' => $status, 'reviewed_by' => $admin->id, 'reviewed_at' => now()]);
            $callback && $callback($locked);

            return $locked;
        });
    }
}
