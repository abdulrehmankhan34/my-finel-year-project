<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AuthorizesCustomerAccess;
use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Http\Resources\PointTransactionResource;
use App\Models\Customer;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class PointController extends Controller
{
    use AuthorizesCustomerAccess;

    public function __construct(private readonly WalletService $walletService) {}

    public function earn(Request $request): JsonResponse
    {
        return $this->mutate($request, 'earn');
    }

    public function redeem(Request $request): JsonResponse
    {
        return $this->mutate($request, 'redeem');
    }

    public function adjust(Request $request): JsonResponse
    {
        return $this->mutate($request, 'adjust');
    }

    private function mutate(Request $request, string $action): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => ['required', 'integer', 'exists:customers,id'],
            'points' => ['required', 'integer'],
            'source' => ['required', 'string', 'max:255'],
            'meta' => ['nullable', 'array'],
        ]);

        if ($action === 'earn' && ($response = $this->authorizeCustomerId($request, (int) $validated['customer_id']))) {
            return $response;
        }

        $customer = Customer::with('wallet')->findOrFail($validated['customer_id']);

        try {
            $transaction = match ($action) {
                'earn' => $this->walletService->earn($customer, $validated['points'], $validated['source'], $validated['meta'] ?? null),
                'redeem' => $this->walletService->redeem($customer, $validated['points'], $validated['source'], $validated['meta'] ?? null),
                'adjust' => $this->walletService->adjust($customer, $validated['points'], $validated['source'], $validated['meta'] ?? null),
            };
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $customer->refresh()->load('wallet');

        return response()->json([
            'data' => new PointTransactionResource($transaction),
            'customer' => new CustomerResource($customer),
        ]);
    }
}
