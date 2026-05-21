<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Models\PointTransaction;
use App\Models\Reward;
use App\Models\Wallet;
use Illuminate\Http\JsonResponse;

class AdminStatsController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $startOfMonth = now()->startOfMonth();

        $customerQuery = Customer::query()->where('role', Customer::ROLE_CUSTOMER);

        $totalCustomers = (clone $customerQuery)->count();
        $activeCustomers = (clone $customerQuery)->where('status', 'active')->count();
        $newCustomersThisMonth = (clone $customerQuery)->where('created_at', '>=', $startOfMonth)->count();

        $totalRewards = Reward::query()->count();
        $activeRewards = Reward::query()->where('is_active', true)->count();

        $walletStats = Wallet::query()
            ->selectRaw('COALESCE(SUM(points_balance), 0) as total_balance, COALESCE(SUM(lifetime_earned), 0) as total_lifetime')
            ->first();

        $transactionsThisMonth = PointTransaction::query()
            ->where('created_at', '>=', $startOfMonth)
            ->count();

        $pointsEarnedThisMonth = PointTransaction::query()
            ->where('type', 'earn')
            ->where('created_at', '>=', $startOfMonth)
            ->sum('points');

        $pointsRedeemedThisMonth = PointTransaction::query()
            ->where('type', 'redeem')
            ->where('created_at', '>=', $startOfMonth)
            ->sum('points');

        $recentCustomers = Customer::query()
            ->where('role', Customer::ROLE_CUSTOMER)
            ->with('wallet')
            ->latest()
            ->limit(5)
            ->get();

        $recentTransactions = PointTransaction::query()
            ->with('customer:id,name,email')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn ($tx) => [
                'id' => $tx->id,
                'customer_id' => $tx->customer_id,
                'customer_name' => $tx->customer?->name,
                'type' => $tx->type,
                'points' => $tx->points,
                'source' => $tx->source,
                'created_at' => $tx->created_at?->toIso8601String(),
            ]);

        $tierBreakdown = Wallet::query()
            ->join('customers', 'customers.id', '=', 'wallets.customer_id')
            ->where('customers.role', Customer::ROLE_CUSTOMER)
            ->select('customers.id', 'wallets.lifetime_earned')
            ->get()
            ->groupBy(fn ($row) => $this->tierForLifetime((int) $row->lifetime_earned))
            ->map(fn ($group, $tier) => ['tier' => $tier, 'count' => $group->count()])
            ->values()
            ->all();

        return response()->json([
            'data' => [
                'summary' => [
                    'total_customers' => $totalCustomers,
                    'active_customers' => $activeCustomers,
                    'new_customers_this_month' => $newCustomersThisMonth,
                    'total_rewards' => $totalRewards,
                    'active_rewards' => $activeRewards,
                    'total_points_balance' => (int) ($walletStats->total_balance ?? 0),
                    'total_points_issued' => (int) ($walletStats->total_lifetime ?? 0),
                    'transactions_this_month' => $transactionsThisMonth,
                    'points_earned_this_month' => (int) $pointsEarnedThisMonth,
                    'points_redeemed_this_month' => (int) $pointsRedeemedThisMonth,
                ],
                'tier_breakdown' => $tierBreakdown,
                'recent_customers' => CustomerResource::collection($recentCustomers),
                'recent_transactions' => $recentTransactions,
            ],
        ]);
    }

    private function tierForLifetime(int $lifetime): string
    {
        if ($lifetime >= 5000) {
            return 'Platinum';
        }
        if ($lifetime >= 2000) {
            return 'Gold';
        }
        if ($lifetime >= 500) {
            return 'Silver';
        }

        return 'Bronze';
    }
}
