<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Reward;
use App\Models\Wallet;
use Illuminate\Database\Seeder;

class LoyaltySeeder extends Seeder
{
    public function run(): void
    {
        $demo = Customer::updateOrCreate(
            ['email' => 'alex@example.com'],
            [
                'name' => 'Alex Morgan',
                'password' => 'password123',
                'role' => Customer::ROLE_ADMIN,
                'membership_no' => 'XE-DEMO001',
                'enrollment_channel' => 'web',
                'status' => 'active',
                'joined_at' => now()->subMonths(6),
            ]
        );

        Customer::updateOrCreate(
            ['email' => 'customer@example.com'],
            [
                'name' => 'Demo Customer',
                'password' => 'password123',
                'role' => Customer::ROLE_CUSTOMER,
                'membership_no' => 'XE-DEMO002',
                'enrollment_channel' => 'web',
                'status' => 'active',
                'joined_at' => now()->subMonths(3),
            ]
        );

        $demoCustomer = Customer::where('email', 'customer@example.com')->first();
        if ($demoCustomer) {
            Wallet::firstOrCreate(
                ['customer_id' => $demoCustomer->id],
                ['points_balance' => 800, 'lifetime_earned' => 1200]
            );
        }

        Wallet::firstOrCreate(
            ['customer_id' => $demo->id],
            ['points_balance' => 1250, 'lifetime_earned' => 3200]
        );

        $rewards = [
            ['title' => 'Free Coffee', 'description' => 'Any size brewed coffee', 'category' => 'Food & Drink', 'points_cost' => 150, 'tier_required' => null, 'image_emoji' => '☕', 'stock' => null],
            ['title' => 'Free Pastry', 'description' => 'Muffin or croissant of your choice', 'category' => 'Food & Drink', 'points_cost' => 200, 'tier_required' => null, 'image_emoji' => '🥐', 'stock' => 30],
            ['title' => '10% Off Purchase', 'description' => 'Discount on your next order', 'category' => 'Discount', 'points_cost' => 300, 'tier_required' => 'Silver', 'image_emoji' => '🏷️', 'stock' => 50],
            ['title' => '20% Off Fashion', 'description' => 'Valid on apparel items', 'category' => 'Discount', 'points_cost' => 450, 'tier_required' => 'Silver', 'image_emoji' => '👕', 'stock' => 40],
            ['title' => 'Free Delivery', 'description' => 'Waived delivery fee on next order', 'category' => 'Shipping', 'points_cost' => 250, 'tier_required' => null, 'image_emoji' => '🚚', 'stock' => null],
            ['title' => 'Movie Ticket', 'description' => 'Standard admission', 'category' => 'Entertainment', 'points_cost' => 800, 'tier_required' => 'Gold', 'image_emoji' => '🎬', 'stock' => 20],
            ['title' => 'Concert Voucher', 'description' => '$25 off live events', 'category' => 'Entertainment', 'points_cost' => 950, 'tier_required' => 'Gold', 'image_emoji' => '🎵', 'stock' => 15],
            ['title' => 'Spa Voucher', 'description' => '60-min relaxation session', 'category' => 'Wellness', 'points_cost' => 1500, 'tier_required' => 'Gold', 'image_emoji' => '🧖', 'stock' => 10],
            ['title' => 'Gym Day Pass', 'description' => 'One-day premium gym access', 'category' => 'Wellness', 'points_cost' => 600, 'tier_required' => 'Silver', 'image_emoji' => '💪', 'stock' => 25],
            ['title' => 'VIP Lounge Access', 'description' => 'One-day premium lounge pass', 'category' => 'Experience', 'points_cost' => 2500, 'tier_required' => 'Platinum', 'image_emoji' => '✨', 'stock' => 5],
        ];

        foreach ($rewards as $reward) {
            Reward::firstOrCreate(
                ['title' => $reward['title']],
                array_merge($reward, ['is_active' => true, 'is_featured' => false])
            );
        }
    }
}
