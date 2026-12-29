<?php

namespace App\Features\Users\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** For the user and admins only: it includes the email and phone number. */
class UserResource extends JsonResource
{
    /** @var array{name: string, ends_at: ?string}|null */
    private ?array $plan = null;

    /** @param array{name: string, ends_at: ?string} $plan */
    public function withPlan(array $plan): static
    {
        $this->plan = $plan;

        return $this;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'phone_number' => $this->phone_number,
            'bio' => $this->bio,
            'role' => $this->role,
            'status' => $this->status,
            'locale' => $this->locale,
            'created_at' => $this->created_at,
            'plan' => $this->when($this->plan !== null, $this->plan),
        ];
    }
}
