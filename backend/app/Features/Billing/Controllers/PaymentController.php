<?php

namespace App\Features\Billing\Controllers;

use App\Features\Billing\Requests\StorePaymentRequest;
use App\Features\Billing\Resources\PaymentResource;
use App\Features\Billing\Services\PaymentService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function store(StorePaymentRequest $request): JsonResponse
    {
        $payment = $this->payments->send($request->user(), $request->integer('plan_id'), $request->validated('bank_reference'));

        return (new PaymentResource($payment))->response()->setStatusCode(201);
    }

    public function index(Request $request)
    {
        return PaymentResource::collection($this->payments->listForStudent($request->user()));
    }
}
