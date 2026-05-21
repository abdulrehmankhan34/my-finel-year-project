<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AuthorizesCustomerAccess;
use App\Http\Controllers\Controller;
use App\Http\Resources\RewardResource;
use App\Models\Customer;
use App\Models\Reward;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class RewardController extends Controller
{
    use AuthorizesCustomerAccess;

    public function __construct(private readonly WalletService $walletService) {}

    public function index(): JsonResponse
    {
        $rewards = Reward::query()->orderBy('points_cost')->get();

        return response()->json(['data' => RewardResource::collection($rewards)]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:100'],
            'points_cost' => ['required', 'integer', 'min:1'],
            'tier_required' => ['nullable', 'string', 'in:Bronze,Silver,Gold,Platinum'],
            'image_emoji' => ['nullable', 'string', 'max:16'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'valid_from' => ['nullable', 'date'],
            'valid_to' => ['nullable', 'date'],
        ]);

        $reward = Reward::create($validated);

        return response()->json(['data' => new RewardResource($reward)], 201);
    }

    public function update(Request $request, Reward $reward): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'points_cost' => ['sometimes', 'integer', 'min:1'],
            'tier_required' => ['sometimes', 'nullable', 'string', 'in:Bronze,Silver,Gold,Platinum'],
            'image_emoji' => ['sometimes', 'nullable', 'string', 'max:16'],
            'stock' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'is_featured' => ['sometimes', 'boolean'],
            'valid_from' => ['sometimes', 'nullable', 'date'],
            'valid_to' => ['sometimes', 'nullable', 'date'],
        ]);

        $reward->update($validated);

        return response()->json(['data' => new RewardResource($reward)]);
    }

    public function redeem(Request $request, Reward $reward): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => ['required', 'integer', 'exists:customers,id'],
        ]);

        if ($response = $this->authorizeCustomerId($request, (int) $validated['customer_id'])) {
            return $response;
        }

        if (! $reward->is_active) {
            return response()->json(['message' => 'Reward is not available.'], 422);
        }

        if ($reward->stock !== null && $reward->stock <= 0) {
            return response()->json(['message' => 'Reward is out of stock.'], 422);
        }

        $customer = Customer::with('wallet')->findOrFail($validated['customer_id']);

        try {
            $this->walletService->redeem(
                $customer,
                $reward->points_cost,
                'Redeemed: '.$reward->title,
                ['reward_id' => $reward->id],
            );
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        if ($reward->stock !== null) {
            $reward->decrement('stock');
        }

        $customer->refresh()->load('wallet');

        return response()->json([
            'data' => new RewardResource($reward->fresh()),
            'customer' => new \App\Http\Resources\CustomerResource($customer),
        ]);
    }
}
