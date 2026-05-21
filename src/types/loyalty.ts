export type UserRole = "admin" | "merchant" | "customer" | "guest";
export type Tier = "Bronze" | "Silver" | "Gold" | "Platinum";
export type TransactionType = "earn" | "redeem" | "bonus" | "cashback" | "adjust" | "expire";
export type RewardType = "points" | "cashback" | "stamp" | "freebie";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tier: Tier;
  points: number;
  totalPointsEarned: number;
  stamps: number;
  avatar?: string;
  joinedAt: string;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  type: RewardType;
  category: string;
  image: string;
  expiresAt?: string;
  tierRequired?: Tier;
  available: boolean;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  points: number;
  description: string;
  date: string;
  rewardId?: string;
}

export interface Favorite {
  userId: string;
  rewardId: string;
}

export interface DashboardStats {
  totalPoints: number;
  tier: Tier;
  rewardsRedeemed: number;
  pointsThisMonth: number;
  nextTierPoints: number;
  stamps: number;
}

export const TIER_THRESHOLDS: Record<Tier, number> = {
  Bronze: 0,
  Silver: 500,
  Gold: 2000,
  Platinum: 5000,
};

export const TIER_COLORS: Record<Tier, string> = {
  Bronze: "text-amber-600",
  Silver: "text-silver",
  Gold: "text-gold",
  Platinum: "text-platinum",
};
