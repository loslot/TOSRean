<?php

namespace App\Features\Billing\Controllers;

use App\Enums\PaymentStatus;
use App\Features\Billing\Resources\PaymentResource;
use App\Features\Billing\Services\PaymentService;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class AdminPaymentController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function index(Request $request)
    {
        $filters = $request->validate(['status' => ['nullable', Rule::enum(PaymentStatus::class)]]);

        return PaymentResource::collection($this->payments->list($filters['status'] ?? null));
    }

    public function confirm(Request $request, int $id): PaymentResource
    {
        return new PaymentResource($this->payments->confirm($this->reviewable($id), $request->user()));
    }

    public function reject(Request $request, int $id): PaymentResource
    {
        return new PaymentResource($this->payments->reject($this->reviewable($id), $request->user()));
    }

    private function reviewable(int $id): Payment
    {
        $payment = Payment::findOrFail($id);
        Gate::authorize('review', $payment);

        return $payment;
    }
}
