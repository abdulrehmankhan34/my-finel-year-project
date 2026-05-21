import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { TIER_THRESHOLDS, TIER_COLORS } from "@/types/loyalty";
import { TrendingUp, Gift, Star, Stamp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { user, transactions } = useLoyalty();
  if (!user) return null;

  const tiers = ["Bronze", "Silver", "Gold", "Platinum"] as const;
  const currentIndex = tiers.indexOf(user.tier);
  const nextTier = currentIndex < 3 ? tiers[currentIndex + 1] : null;
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : user.totalPointsEarned;
  const currentThreshold = TIER_THRESHOLDS[user.tier];
  const progress = nextTier
    ? ((user.totalPointsEarned - currentThreshold) / (nextThreshold - currentThreshold)) * 100
    : 100;

  const recentTx = transactions.slice(0, 5);
  const earnedThisMonth = transactions
    .filter(t => t.type === "earn" && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.points, 0);
  const redeemedCount = transactions.filter(t => t.type === "redeem").length;

  const stats = [
    { label: "Total Points", value: user.points.toLocaleString(), icon: Star, color: "text-primary" },
    { label: "Earned This Month", value: `+${earnedThisMonth}`, icon: TrendingUp, color: "text-success" },
    { label: "Rewards Redeemed", value: redeemedCount.toString(), icon: Gift, color: "text-gold" },
    { label: "Stamps Collected", value: `${user.stamps}/10`, icon: Stamp, color: "text-platinum" },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      <motion.div variants={item}>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Last 90 days overview for {user.name}</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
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

      {/* Tier Progress */}
      <motion.div variants={item}>
        <Card className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-muted-foreground">Tier Progress</p>
                <p className={`text-2xl font-heading font-bold ${TIER_COLORS[user.tier]}`}>{user.tier}</p>
              </div>
              {nextTier && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Next: {nextTier}</p>
                  <p className="text-sm font-medium">{(nextThreshold - user.totalPointsEarned).toLocaleString()} pts to go</p>
                </div>
              )}
            </div>
            <Progress value={Math.min(progress, 100)} className="h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{currentThreshold.toLocaleString()} pts</span>
              <span>{nextThreshold.toLocaleString()} pts</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stamp Card */}
      <motion.div variants={item}>
        <Card className="bg-card border border-border shadow-sm rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">Stamp Card</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    i < user.stamps
                      ? "bg-success text-success-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {i < user.stamps ? "✓" : i + 1}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Collect 10 stamps for a bonus reward!</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div variants={item}>
        <Card className="bg-card border border-border shadow-sm rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-heading">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTx.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    tx.points > 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                  }`}>
                    {tx.points > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${tx.points > 0 ? "text-success" : "text-destructive"}`}>
                  {tx.points > 0 ? "+" : ""}{tx.points}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
