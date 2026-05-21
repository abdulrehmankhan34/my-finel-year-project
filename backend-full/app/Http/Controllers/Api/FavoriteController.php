<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RewardResource;
use App\Models\Customer;
use App\Models\Reward;
use App\Models\RewardFavorite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var Customer $customer */
        $customer = $request->user();

        $favorites = RewardFavorite::query()
            ->where('customer_id', $customer->id)
            ->with('reward')
            ->latest()
            ->get();

        return response()->json([
            'data' => [
                'reward_ids' => $favorites->pluck('reward_id')->values()->all(),
                'rewards' => RewardResource::collection($favorites->pluck('reward')->filter()),
            ],
        ]);
    }

    public function toggle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'reward_id' => ['required', 'integer', 'exists:rewards,id'],
        ]);

        /** @var Customer $customer */
        $customer = $request->user();
        $reward = Reward::findOrFail($validated['reward_id']);

        $existing = RewardFavorite::query()
            ->where('customer_id', $customer->id)
            ->where('reward_id', $reward->id)
            ->first();

        if ($existing) {
            $existing->delete();
            $isFavorite = false;
            $message = 'Removed from favorites.';
        } else {
            RewardFavorite::create([
                'customer_id' => $customer->id,
                'reward_id' => $reward->id,
            ]);
            $isFavorite = true;
            $message = 'Added to favorites.';
        }

        $rewardIds = RewardFavorite::query()
            ->where('customer_id', $customer->id)
            ->pluck('reward_id')
            ->values()
            ->all();

        return response()->json([
            'message' => $message,
            'data' => [
                'reward_id' => $reward->id,
                'is_favorite' => $isFavorite,
                'reward_ids' => $rewardIds,
            ],
        ]);
    }

    public function destroy(Request $request, Reward $reward): JsonResponse
    {
        /** @var Customer $customer */
        $customer = $request->user();

        $deleted = RewardFavorite::query()
            ->where('customer_id', $customer->id)
            ->where('reward_id', $reward->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'Favorite not found.'], 404);
        }

        $rewardIds = RewardFavorite::query()
            ->where('customer_id', $customer->id)
            ->pluck('reward_id')
            ->values()
            ->all();

        return response()->json([
            'message' => 'Removed from favorites.',
            'data' => [
                'reward_id' => $reward->id,
                'is_favorite' => false,
                'reward_ids' => $rewardIds,
            ],
        ]);
    }
}
