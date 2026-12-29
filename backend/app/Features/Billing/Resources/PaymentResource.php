<?php

namespace App\Features\Billing\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'plan' => $this->plan->only(['id', 'name']),
            'amount_khr' => $this->amount_khr,
            'bank_reference' => $this->bank_reference,
            'status' => $this->status,
            'created_at' => $this->created_at,
            // Loaded only for admins.
            'user' => $this->whenLoaded('user', fn () => $this->user->only(['id', 'full_name', 'email'])),
        ];
    }
}
