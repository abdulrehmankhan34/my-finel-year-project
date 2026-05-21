import { Reward, Transaction, User } from "@/types/loyalty";

export const mockUser: User = {
  id: "u1",
  name: "Alex Johnson",
  email: "alex@example.com",
  role: "customer",
  tier: "Gold",
  points: 2450,
  totalPointsEarned: 4200,
  stamps: 7,
  joinedAt: "2024-08-15",
};

export const mockMerchant: User = {
  id: "m1",
  name: "XE Store Admin",
  email: "admin@xestore.com",
  role: "merchant",
  tier: "Platinum",
  points: 0,
  totalPointsEarned: 0,
  stamps: 0,
  joinedAt: "2024-01-01",
};

export const mockRewards: Reward[] = [
  { id: "r1", name: "Free Coffee", description: "Any medium coffee at participating stores", pointsRequired: 200, type: "freebie", category: "Food & Drink", image: "☕", available: true },
  { id: "r2", name: "$10 Gift Card", description: "Redeemable at any XE partner store", pointsRequired: 500, type: "points", category: "Gift Cards", image: "🎁", available: true },
  { id: "r3", name: "5% Cashback", description: "On your next purchase over $50", pointsRequired: 300, type: "cashback", category: "Cashback", image: "💰", available: true },
  { id: "r4", name: "Movie Tickets", description: "Two tickets to any standard showing", pointsRequired: 800, type: "points", category: "Entertainment", image: "🎬", available: true },
  { id: "r5", name: "Spa Voucher", description: "60-min relaxation session", pointsRequired: 1500, type: "points", category: "Wellness", image: "🧖", available: true, tierRequired: "Gold" },
  { id: "r6", name: "Flight Upgrade", description: "Economy to Business class upgrade", pointsRequired: 5000, type: "points", category: "Travel", image: "✈️", available: true, tierRequired: "Platinum" },
  { id: "r7", name: "10% Store Discount", description: "Valid for 30 days on all items", pointsRequired: 150, type: "cashback", category: "Shopping", image: "🏷️", available: true },
  { id: "r8", name: "Premium Membership", description: "1 month of premium features", pointsRequired: 1000, type: "points", category: "Membership", image: "⭐", available: true, tierRequired: "Silver" },
];

export const mockTransactions: Transaction[] = [
  { id: "t1", userId: "u1", type: "earn", points: 150, description: "Purchase at XE Electronics", date: "2025-04-07T14:30:00" },
  { id: "t2", userId: "u1", type: "earn", points: 75, description: "Purchase at XE Café", date: "2025-04-06T09:15:00" },
  { id: "t3", userId: "u1", type: "redeem", points: -200, description: "Redeemed: Free Coffee", date: "2025-04-05T16:00:00" },
  { id: "t4", userId: "u1", type: "bonus", points: 500, description: "Gold Tier Welcome Bonus", date: "2025-04-01T00:00:00" },
  { id: "t5", userId: "u1", type: "earn", points: 320, description: "Purchase at XE Fashion", date: "2025-03-28T11:45:00" },
  { id: "t6", userId: "u1", type: "cashback", points: 45, description: "5% Cashback Reward", date: "2025-03-25T18:20:00" },
  { id: "t7", userId: "u1", type: "redeem", points: -500, description: "Redeemed: $10 Gift Card", date: "2025-03-20T13:00:00" },
  { id: "t8", userId: "u1", type: "earn", points: 200, description: "Purchase at XE Grocery", date: "2025-03-15T10:30:00" },
  { id: "t9", userId: "u1", type: "earn", points: 90, description: "Purchase at XE Books", date: "2025-03-10T15:00:00" },
  { id: "t10", userId: "u1", type: "earn", points: 180, description: "Purchase at XE Sports", date: "2025-03-05T12:00:00" },
];
