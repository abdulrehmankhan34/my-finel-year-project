<?php

namespace App\Services;

use App\Models\Customer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PasswordResetService
{
    public const TOKEN_EXPIRY_MINUTES = 60;

    public function createTokenForEmail(string $email): ?string
    {
        $customer = Customer::where('email', $email)->first();
        if (! $customer) {
            return null;
        }

        $plainToken = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $email],
            [
                'token' => Hash::make($plainToken),
                'created_at' => now(),
            ]
        );

        return $plainToken;
    }

    public function resetPassword(string $email, string $token, string $password): bool
    {
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();
        if (! $record) {
            return false;
        }

        if (! Hash::check($token, $record->token)) {
            return false;
        }

        $createdAt = $record->created_at ? \Carbon\Carbon::parse($record->created_at) : null;
        if (! $createdAt || $createdAt->copy()->addMinutes(self::TOKEN_EXPIRY_MINUTES)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return false;
        }

        $customer = Customer::where('email', $email)->first();
        if (! $customer) {
            return false;
        }

        $customer->update(['password' => $password]);
        $customer->tokens()->delete();
        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return true;
    }
}
