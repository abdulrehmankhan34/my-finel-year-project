<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AuthorizesCustomerAccess;
use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Http\Resources\PointTransactionResource;
use App\Models\Customer;
use App\Models\Wallet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CustomerController extends Controller
{
    use AuthorizesCustomerAccess;

    public function index(): JsonResponse
    {
        $customers = Customer::query()->orderBy('name')->get();

        return response()->json(['data' => CustomerResource::collection($customers)]);
    }

    public function show(Request $request, Customer $customer): JsonResponse
    {
        if ($response = $this->authorizeCustomerAccess($request, $customer)) {
            return $response;
        }

        $customer->load('wallet');

        return response()->json(['data' => new CustomerResource($customer)]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', 'unique:customers,email'],
            'phone' => ['nullable', 'string', 'max:50'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', 'string', 'max:16'],
            'enrollment_channel' => ['nullable', 'string', 'max:50'],
            'status' => ['nullable', 'in:active,inactive'],
        ]);

        $customer = Customer::create([
            ...$validated,
            'password' => Str::password(16),
            'role' => Customer::ROLE_CUSTOMER,
            'membership_no' => 'XE-'.strtoupper(Str::random(8)),
            'status' => $validated['status'] ?? 'active',
            'joined_at' => now(),
        ]);

        Wallet::create(['customer_id' => $customer->id]);
        $customer->load('wallet');

        return response()->json(['data' => new CustomerResource($customer)], 201);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255', 'unique:customers,email,'.$customer->id],
            'phone' => ['sometimes', 'nullable', 'string', 'max:50'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $customer->update($validated);
        $customer->load('wallet');

        return response()->json(['data' => new CustomerResource($customer)]);
    }

    public function transactions(Request $request, Customer $customer): JsonResponse
    {
        if ($response = $this->authorizeCustomerAccess($request, $customer)) {
            return $response;
        }

        $transactions = $customer->pointTransactions()->latest()->limit(100)->get();

        return response()->json(['data' => PointTransactionResource::collection($transactions)]);
    }
}
