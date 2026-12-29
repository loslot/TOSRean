<?php

namespace App\Features\Billing\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** The resource is the array of PlanService::current(). */
class SubscriptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'plan' => new PlanResource($this->resource['plan']),
            'ends_at' => $this->resource['ends_at'],
        ];
    }
}
