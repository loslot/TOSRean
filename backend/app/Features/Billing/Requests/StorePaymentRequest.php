<?php

namespace App\Features\Billing\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StorePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // The route already requires the STUDENT role.
    }

    /** "ft 123" and "FT123" are the same transaction, so it cannot be used twice. */
    protected function prepareForValidation(): void
    {
        $reference = $this->input('bank_reference');

        if (is_string($reference)) {
            $this->merge(['bank_reference' => Str::upper(preg_replace('/\s+/u', '', $reference) ?? '')]);
        }
    }

    public function rules(): array
    {
        return [
            'plan_id' => ['required', 'integer', Rule::exists('plans', 'id')->where('is_active', true)->where(fn ($query) => $query->where('price_khr', '>', 0))],
            'bank_reference' => ['required', 'string', 'max:50', Rule::unique('payments', 'bank_reference')],
        ];
    }

    public function messages(): array
    {
        return ['bank_reference.unique' => 'This transaction number was already used.'];
    }
}
