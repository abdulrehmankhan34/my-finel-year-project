<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\PointTransaction;
use App\Models\Wallet;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class WalletService
{
    public function earn(Customer $customer, int $points, string $source, ?array $meta = null): PointTransaction
    {
        if ($points <= 0) {
            throw new InvalidArgumentException('Points must be positive.');
        }

        return $this->apply($customer, 'earn', $points, $source, $meta, increaseBalance: true);
    }

    public function redeem(Customer $customer, int $points, string $source, ?array $meta = null): PointTransaction
    {
        if ($points <= 0) {
            throw new InvalidArgumentException('Points must be positive.');
        }

        $wallet = $this->walletFor($customer);
        if ($wallet->points_balance < $points) {
            throw new InvalidArgumentException('Insufficient points balance.');
        }

        return $this->apply($customer, 'redeem', -$points, $source, $meta, increaseBalance: false);
    }

    public function adjust(Customer $customer, int $points, string $source, ?array $meta = null): PointTransaction
    {
        if ($points === 0) {
            throw new InvalidArgumentException('Adjustment points cannot be zero.');
        }

        return $this->apply($customer, 'adjust', $points, $source, $meta, increaseBalance: $points > 0);
    }

    private function apply(
        Customer $customer,
        string $type,
        int $pointsDelta,
        string $source,
        ?array $meta,
        bool $increaseBalance,
    ): PointTransaction {
        return DB::transaction(function () use ($customer, $type, $pointsDelta, $source, $meta, $increaseBalance) {
            $wallet = $this->walletFor($customer);

            if (! $increaseBalance && $wallet->points_balance + $pointsDelta < 0) {
                throw new InvalidArgumentException('Insufficient points balance.');
            }

            $wallet->points_balance += $pointsDelta;
            if ($increaseBalance && $pointsDelta > 0) {
                $wallet->lifetime_earned += $pointsDelta;
            }
            $wallet->save();

            return PointTransaction::create([
                'customer_id' => $customer->id,
                'type' => $type,
                'points' => abs($pointsDelta),
                'source' => $source,
                'meta' => $meta,
            ]);
        });
    }

    private function walletFor(Customer $customer): Wallet
    {
        return $customer->wallet()->firstOrCreate([], [
            'points_balance' => 0,
            'lifetime_earned' => 0,
        ]);
    }
}
