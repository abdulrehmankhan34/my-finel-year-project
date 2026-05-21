import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { User, Reward, Tier, TIER_THRESHOLDS, Transaction, UserRole } from "@/types/loyalty";
import { apiRequest } from "@/lib/api";
import { clearAuthToken, getAuthToken, setAuthToken } from "@/lib/auth-storage";
import { authToasts } from "@/lib/auth-toasts";
import { toast } from "sonner";

interface LoyaltyState {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isAuthLoading: boolean;
  rewards: Reward[];
  transactions: Transaction[];
  favorites: string[];
}

interface LoyaltyContextType extends LoyaltyState {
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  loginAsGuest: () => void;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  redeemReward: (rewardId: string) => Promise<boolean>;
  toggleFavorite: (rewardId: string) => Promise<void>;
  isFavorite: (rewardId: string) => boolean;
  canRedeem: (reward: Reward) => boolean;
  simulatePurchase: (amount: number, store: string) => Promise<void>;
  getEligibleRewards: () => Reward[];
  refreshData: () => Promise<void>;
}

const LoyaltyContext = createContext<LoyaltyContextType | null>(null);

const calculateTier = (totalPoints: number): Tier => {
  if (totalPoints >= TIER_THRESHOLDS.Platinum) return "Platinum";
  if (totalPoints >= TIER_THRESHOLDS.Gold) return "Gold";
  if (totalPoints >= TIER_THRESHOLDS.Silver) return "Silver";
  return "Bronze";
};

type ApiCustomer = {
  id: number;
  name: string;
  email: string | null;
  role?: UserRole | "admin" | "customer";
  joined_at?: string | null;
  wallet?: {
    points_balance: number;
    lifetime_earned: number;
  } | null;
};

type AuthResponse = {
  data: ApiCustomer;
  token: string;
};

type SignupResponse = {
  message?: string;
};

type ApiReward = {
  id: number;
  title: string;
  description: string | null;
  category?: string | null;
  points_cost: number;
  tier_required?: Tier | null;
  image_emoji?: string | null;
  is_active: boolean;
  stock: number | null;
};

type ApiPointTransaction = {
  id: number;
  customer_id: number;
  type: "earn" | "redeem" | "expire" | "adjust";
  points: number;
  source: string;
  created_at: string;
};

type ApiFavoritesResponse = {
  data: {
    reward_ids: number[];
  };
};

type ApiFavoriteToggleResponse = {
  message?: string;
  data: {
    reward_id: number;
    is_favorite: boolean;
    reward_ids: number[];
  };
};

function mapFavoriteIds(rewardIds: number[]): string[] {
  return rewardIds.map((id) => String(id));
}

const TIER_ORDER: Tier[] = ["Bronze", "Silver", "Gold", "Platinum"];
const FALLBACK_REWARD_ICON = "🎁";

function extractList<T>(payload: unknown): T[] {
  const root = payload as { data?: unknown };
  const firstData = root?.data;
  if (Array.isArray(firstData)) return firstData as T[];
  if (firstData && typeof firstData === "object" && Array.isArray((firstData as { data?: unknown[] }).data)) {
    return (firstData as { data: T[] }).data;
  }
  return [];
}

function mapTier(totalPoints: number): Tier {
  return calculateTier(totalPoints);
}

function mapApiRole(role?: string): UserRole {
  if (role === "admin") return "admin";
  return "customer";
}

function mapCustomerToUser(customer: ApiCustomer): User {
  const points = customer.wallet?.points_balance ?? 0;
  const totalEarned = customer.wallet?.lifetime_earned ?? points;
  return {
    id: String(customer.id),
    name: customer.name,
    email: customer.email ?? "",
    role: mapApiRole(customer.role),
    tier: mapTier(totalEarned),
    points,
    totalPointsEarned: totalEarned,
    stamps: 0,
    joinedAt: customer.joined_at ?? new Date().toISOString(),
  };
}

function mapReward(raw: ApiReward): Reward {
  return {
    id: String(raw.id),
    name: raw.title,
    description: raw.description ?? "",
    pointsRequired: raw.points_cost,
    type: "points",
    category: raw.category ?? "General",
    image: raw.image_emoji ?? FALLBACK_REWARD_ICON,
    tierRequired: raw.tier_required ?? undefined,
    available: raw.is_active && (raw.stock === null || raw.stock > 0),
  };
}

export function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const loadFavorites = useCallback(async () => {
    const response = await apiRequest<ApiFavoritesResponse>("/favorites");
    setFavorites(mapFavoriteIds(response.data.reward_ids));
  }, []);

  const refreshData = useCallback(async () => {
    if (!user || isGuest) return;
    const [customerRes, rewardsRes, txRes] = await Promise.all([
      apiRequest<{ data: ApiCustomer }>(`/customers/${user.id}`),
      apiRequest<{ data: unknown }>("/rewards"),
      apiRequest<{ data: unknown }>(`/customers/${user.id}/transactions`),
      loadFavorites(),
    ]);

    setUser(mapCustomerToUser(customerRes.data));
    setRewards(extractList<ApiReward>(rewardsRes).map(mapReward));
    setTransactions(
      extractList<ApiPointTransaction>(txRes).map((tx) => ({
        id: String(tx.id),
        userId: String(tx.customer_id),
        type: tx.type === "adjust" || tx.type === "expire" || tx.type === "redeem" || tx.type === "earn"
          ? tx.type
          : "earn",
        points: tx.points,
        description: tx.source,
        date: tx.created_at,
      }))
    );
  }, [user, isGuest, loadFavorites]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    apiRequest<{ data: ApiCustomer }>("/auth/me")
      .then((response) => {
        setUser(mapCustomerToUser(response.data));
        setIsAuthenticated(true);
        setIsGuest(false);
      })
      .catch(() => {
        clearAuthToken();
      })
      .finally(() => setIsAuthLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        skipAuth: true,
      });

      setAuthToken(response.token);
      const mappedUser = mapCustomerToUser(response.data);
      setUser(mappedUser);
      setIsAuthenticated(true);
      setIsGuest(false);
      authToasts.loginSuccess(mappedUser.name);
      return true;
    } catch (error) {
      authToasts.loginFailed(error instanceof Error ? error.message : "Invalid email or password.");
      return false;
    }
  }, []);

  const loginAsGuest = useCallback(() => {
    clearAuthToken();
    setUser({ id: "guest", name: "Guest", email: "", role: "guest", tier: "Bronze", points: 0, totalPointsEarned: 0, stamps: 0, joinedAt: new Date().toISOString() });
    setIsAuthenticated(false);
    setIsGuest(true);
    setRewards([]);
    setTransactions([]);
    setFavorites([]);
    authToasts.guestMode();
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const response = await apiRequest<SignupResponse>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        skipAuth: true,
      });

      clearAuthToken();
      setUser(null);
      setIsAuthenticated(false);
      setIsGuest(false);
      authToasts.signupSuccess();
      return true;
    } catch (error) {
      authToasts.signupFailed(error instanceof Error ? error.message : "Could not create account.");
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) {
        await apiRequest("/auth/logout", { method: "POST" });
      }
    } catch {
      // Clear local session even if API logout fails.
    } finally {
      clearAuthToken();
      setUser(null);
      setIsAuthenticated(false);
      setIsGuest(false);
      setRewards([]);
      setTransactions([]);
      setFavorites([]);
      authToasts.logoutSuccess();
    }
  }, []);

  const canRedeem = useCallback((reward: Reward): boolean => {
    if (!user || isGuest) return false;
    if (user.points < reward.pointsRequired) return false;
    if (reward.tierRequired) {
      const userTierIndex = TIER_ORDER.indexOf(user.tier);
      const requiredTierIndex = TIER_ORDER.indexOf(reward.tierRequired);
      if (userTierIndex < requiredTierIndex) return false;
    }
    return reward.available;
  }, [user, isGuest]);

  const redeemReward = useCallback(async (rewardId: string): Promise<boolean> => {
    const reward = rewards.find(r => r.id === rewardId);
    if (!reward || !user || !canRedeem(reward)) {
      toast.error("Unable to redeem this reward");
      return false;
    }
    try {
      await apiRequest(`/rewards/${rewardId}/redeem`, {
        method: "POST",
        body: JSON.stringify({ customer_id: Number(user.id) }),
      });
      await refreshData();
      toast.success(`Redeemed ${reward.name} for ${reward.pointsRequired} points!`);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Redeem failed");
      return false;
    }
  }, [rewards, user, canRedeem, refreshData]);

  const toggleFavorite = useCallback(async (rewardId: string) => {
    if (isGuest || !isAuthenticated) {
      toast.error("Sign up to save favorites!");
      return;
    }
    try {
      const response = await apiRequest<ApiFavoriteToggleResponse>("/favorites/toggle", {
        method: "POST",
        body: JSON.stringify({ reward_id: Number(rewardId) }),
      });
      setFavorites(mapFavoriteIds(response.data.reward_ids));
      toast.success(response.message ?? (response.data.is_favorite ? "Added to favorites" : "Removed from favorites"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update favorites");
    }
  }, [isGuest, isAuthenticated]);

  const isFavorite = useCallback((rewardId: string) => favorites.includes(rewardId), [favorites]);

  const simulatePurchase = useCallback(async (amount: number, store: string) => {
    if (!user || isGuest) return;
    const pointsEarned = Math.floor(amount * 10);
    try {
      await apiRequest("/points/earn", {
        method: "POST",
        body: JSON.stringify({
          customer_id: Number(user.id),
          points: pointsEarned,
          source: `Purchase at ${store}`,
          meta: { amount, store },
        }),
      });
      await refreshData();
      toast.success(`Earned ${pointsEarned} points from ${store}!`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transaction failed");
    }
  }, [user, isGuest, refreshData]);

  const getEligibleRewards = useCallback(() => {
    if (!user) return [];
    return rewards.filter(r => canRedeem(r));
  }, [user, rewards, canRedeem]);

  useEffect(() => {
    if (!user || isGuest) return;
    refreshData().catch(() => {
      toast.error("Failed to refresh loyalty data from backend.");
    });
  }, [user?.id, isGuest]); // eslint-disable-line react-hooks/exhaustive-deps

  const isAdmin = user?.role === "admin" && isAuthenticated;

  return (
    <LoyaltyContext.Provider value={{
      user, isAuthenticated, isGuest, isAuthLoading, isAdmin, rewards, transactions, favorites,
      login, loginAsGuest, signup, logout, redeemReward, toggleFavorite,
      isFavorite, canRedeem, simulatePurchase, getEligibleRewards, refreshData,
    }}>
      {children}
    </LoyaltyContext.Provider>
  );
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext);
  if (!ctx) throw new Error("useLoyalty must be used within LoyaltyProvider");
  return ctx;
}
