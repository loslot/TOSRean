<?php

namespace App\Features\Billing\Controllers;

use App\Features\Billing\Resources\PlanResource;
use App\Features\Billing\Resources\SubscriptionResource;
use App\Features\Billing\Services\PlanService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class PlanController extends Controller
{
    public function __construct(private readonly PlanService $plans) {}

    public function index()
    {
        return PlanResource::collection($this->plans->list());
    }

    public function mySubscription(Request $request): SubscriptionResource
    {
        return new SubscriptionResource($this->plans->current($request->user()->id));
    }
}
