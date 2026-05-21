import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Gift,
  Star,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  UserPlus,
  Activity,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

type AdminSummary = {
  total_customers: number;
  active_customers: number;
  new_customers_this_month: number;
  total_rewards: number;
  active_rewards: number;
  total_points_balance: number;
  total_points_issued: number;
  transactions_this_month: number;
  points_earned_this_month: number;
  points_redeemed_this_month: number;
};

type TierBreakdown = { tier: string; count: number };

type RecentCustomer = {
  id: number;
  name: string;
  email: string | null;
  wallet?: { points_balance: number; lifetime_earned: number } | null;
};

type RecentTransaction = {
  id: number;
  customer_name?: string;
  type: string;
  points: number;
  source: string;
  created_at: string;
};

type AdminDashboardData = {
  summary: AdminSummary;
  tier_breakdown: TierBreakdown[];
  recent_customers: RecentCustomer[];
  recent_transactions: RecentTransaction[];
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const TIER_COLORS: Record<string, string> = {
  Bronze: "text-amber-600",
  Silver: "text-silver",
  Gold: "text-gold",
  Platinum: "text-platinum",
};

export default function AdminDashboard() {
  const { user } = useLoyalty();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ data: AdminDashboardData }>("/admin/dashboard")
      .then((res) => {
        const payload = res.data;
        setData({
          ...payload,
          recent_customers: Array.isArray(payload.recent_customers)
            ? payload.recent_customers
            : (payload.recent_customers as { data?: RecentCustomer[] })?.data ?? [],
        });
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load admin dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-muted-foreground text-sm">
        Loading admin dashboard...
      </div>
    );
  }

  if (!data) return null;

  const { summary, tier_breakdown, recent_customers, recent_transactions } = data;

  const statCards = [
    { label: "Total Customers", value: summary.total_customers, icon: Users, color: "text-primary" },
    { label: "Active Customers", value: summary.active_customers, icon: Activity, color: "text-success" },
    { label: "New This Month", value: summary.new_customers_this_month, icon: UserPlus, color: "text-info" },
    { label: "Active Rewards", value: `${summary.active_rewards}/${summary.total_rewards}`, icon: Gift, color: "text-gold" },
    { label: "Points in Circulation", value: summary.total_points_balance.toLocaleString(), icon: Star, color: "text-primary" },
    { label: "Lifetime Points Issued", value: summary.total_points_issued.toLocaleString(), icon: TrendingUp, color: "text-success" },
    { label: "Earned This Month", value: `+${summary.points_earned_this_month.toLocaleString()}`, icon: ArrowUpRight, color: "text-success" },
    { label: "Redeemed This Month", value: summary.points_redeemed_this_month.toLocaleString(), icon: ArrowDownRight, color: "text-destructive" },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Program overview — welcome, {user?.name}
          </p>
        </div>
        <Button asChild className="gradient-primary shrink-0">
          <Link to="/manage">
            <Settings className="h-4 w-4 mr-2" />
            Open Manage Panel
          </Link>
        </Button>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="bg-card border border-border shadow-sm rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`h-10 w-10 rounded-full bg-secondary flex items-center justify-center ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-heading font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div variants={item}>
          <Card className="bg-card border border-border shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Customers by Tier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {["Bronze", "Silver", "Gold", "Platinum"].map((tier) => {
                const row = tier_breakdown.find((t) => t.tier === tier) ?? { tier, count: 0 };
                const max = Math.max(...tier_breakdown.map((t) => t.count), 1);
                const pct = (row.count / max) * 100;
                return (
                  <div key={tier}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={`font-medium ${TIER_COLORS[tier]}`}>{tier}</span>
                      <span className="text-muted-foreground">{row.count} customers</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="bg-card border border-border shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Recent Signups</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recent_customers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No customers yet.</p>
              ) : (
                recent_customers.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {(c.wallet?.points_balance ?? 0).toLocaleString()} pts
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div variants={item}>
        <Card className="bg-card border border-border shadow-sm rounded-xl">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-heading">Recent Program Activity</CardTitle>
            <span className="text-xs text-muted-foreground">
              {summary.transactions_this_month} transactions this month
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            {recent_transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            ) : (
              recent_transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      tx.type === "earn" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                    }`}>
                      {tx.type === "earn" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tx.source}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.customer_name ?? "Customer"} · {new Date(tx.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${tx.type === "earn" ? "text-success" : "text-destructive"}`}>
                    {tx.type === "earn" ? "+" : "-"}{tx.points}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
