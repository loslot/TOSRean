<?php

namespace App\Features\Billing\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return $this->resource->only(['id', 'code', 'name', 'price_khr', 'duration_days', 'ai_daily_limit']);
    }
}
