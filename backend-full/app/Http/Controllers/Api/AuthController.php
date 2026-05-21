<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Models\Wallet;
use App\Services\PasswordResetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function __construct(private readonly PasswordResetService $passwordReset) {}

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $customer = Customer::with('wallet')->where('email', $validated['email'])->first();

        if (! $customer || ! Hash::check($validated['password'], $customer->password)) {
            return response()->json(['message' => 'Invalid email or password.'], 401);
        }

        $customer->tokens()->delete();
        $token = $customer->createToken('auth')->plainTextToken;

        return response()->json([
            'data' => new CustomerResource($customer),
            'token' => $token,
        ]);
    }

    public function signup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:customers,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $customer = Customer::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => Customer::ROLE_CUSTOMER,
            'membership_no' => 'XE-'.strtoupper(Str::random(8)),
            'enrollment_channel' => 'web',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        Wallet::create([
            'customer_id' => $customer->id,
            'points_balance' => 250,
            'lifetime_earned' => 250,
        ]);

        return response()->json([
            'message' => 'Account created successfully. Please log in with your email and password.',
        ], 201);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request): JsonResponse
    {
        $customer = $request->user();
        $customer->load('wallet');

        return response()->json(['data' => new CustomerResource($customer)]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $plainToken = $this->passwordReset->createTokenForEmail($validated['email']);

        $response = [
            'message' => 'If an account exists for this email, password reset instructions have been sent.',
        ];

        if ($plainToken && config('app.debug')) {
            $frontendBase = rtrim(env('FRONTEND_URL', 'http://localhost:8080'), '/');
            $response['dev'] = [
                'reset_token' => $plainToken,
                'reset_url' => $frontendBase.'/reset-password?email='.urlencode($validated['email']).'&token='.urlencode($plainToken),
                'note' => 'Shown only in debug mode. Configure email in production.',
            ];
        }

        return response()->json($response);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $success = $this->passwordReset->resetPassword(
            $validated['email'],
            $validated['token'],
            $validated['password'],
        );

        if (! $success) {
            return response()->json([
                'message' => 'Invalid or expired reset link. Please request a new one.',
            ], 422);
        }

        return response()->json([
            'message' => 'Password updated successfully. You can log in with your new password.',
        ]);
    }
}
