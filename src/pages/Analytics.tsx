import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const COLORS = ["hsl(239, 84%, 67%)", "hsl(152, 69%, 45%)", "hsl(43, 74%, 60%)", "hsl(0, 72%, 51%)"];

export default function Analytics() {
  const { transactions, rewards, user } = useLoyalty();

  // Monthly points data
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const month = d.toLocaleDateString("en", { month: "short" });
    const earned = transactions
      .filter(t => t.points > 0 && new Date(t.date).getMonth() === d.getMonth() && new Date(t.date).getFullYear() === d.getFullYear())
      .reduce((s, t) => s + t.points, 0);
    const redeemed = Math.abs(
      transactions
        .filter(t => t.points < 0 && new Date(t.date).getMonth() === d.getMonth() && new Date(t.date).getFullYear() === d.getFullYear())
        .reduce((s, t) => s + t.points, 0)
    );
    return { month, earned, redeemed };
  });

  // Transaction type breakdown
  const typeBreakdown = [
    { name: "Earn", value: transactions.filter(t => t.type === "earn").length },
    { name: "Redeem", value: transactions.filter(t => t.type === "redeem").length },
    { name: "Bonus", value: transactions.filter(t => t.type === "bonus").length },
    { name: "Cashback", value: transactions.filter(t => t.type === "cashback").length },
  ].filter(d => d.value > 0);

  // Points balance over time
  let runningBalance = 0;
  const balanceData = [...transactions].reverse().map(tx => {
    runningBalance += tx.points;
    return { date: new Date(tx.date).toLocaleDateString("en", { month: "short", day: "numeric" }), balance: runningBalance };
  });

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="font-heading text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Loyalty performance insights</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Points Earned vs Redeemed */}
        <motion.div variants={item}>
          <Card className="glass border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-heading">Earned vs Redeemed</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyData}>
                  <XAxis dataKey="month" tick={{ fill: "hsl(220,15%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(220,15%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(230,22%,10%)", border: "1px solid hsl(230,15%,18%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(220,20%,92%)" }}
                  />
                  <Bar dataKey="earned" fill="hsl(152,69%,45%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="redeemed" fill="hsl(0,72%,51%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Transaction Types */}
        <motion.div variants={item}>
          <Card className="glass border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-heading">Transaction Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={typeBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                    {typeBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "hsl(230,22%,10%)", border: "1px solid hsl(230,15%,18%)", borderRadius: 8, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {typeBreakdown.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-muted-foreground">{d.name}</span>
                    <span className="font-bold">{d.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Points Balance Over Time */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="glass border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-heading">Points Balance Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={balanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(230,15%,18%)" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(220,15%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(220,15%,55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(230,22%,10%)", border: "1px solid hsl(230,15%,18%)", borderRadius: 8, fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="balance" stroke="hsl(239,84%,67%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
