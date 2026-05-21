<?php

namespace App\Http\Resources;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Customer */
class CustomerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $this->loadMissing('wallet');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role ?? Customer::ROLE_CUSTOMER,
            'phone' => $this->phone,
            'membership_no' => $this->membership_no,
            'status' => $this->status,
            'joined_at' => $this->joined_at?->toIso8601String(),
            'wallet' => $this->wallet ? [
                'points_balance' => $this->wallet->points_balance,
                'lifetime_earned' => $this->wallet->lifetime_earned,
            ] : null,
        ];
    }
}
