import { useState } from "react";
import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { TransactionType } from "@/types/loyalty";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } };

const typeLabels: Record<TransactionType, { label: string; color: string }> = {
  earn: { label: "Earned", color: "bg-success/10 text-success" },
  redeem: { label: "Redeemed", color: "bg-destructive/10 text-destructive" },
  bonus: { label: "Bonus", color: "bg-primary/10 text-primary" },
  cashback: { label: "Cashback", color: "bg-gold/10 text-gold" },
  adjust: { label: "Adjusted", color: "bg-info/10 text-info" },
  expire: { label: "Expired", color: "bg-warning/10 text-warning" },
};

const filters: (TransactionType | "all")[] = ["all", "earn", "redeem", "adjust", "expire", "bonus", "cashback"];

export default function Transactions() {
  const { transactions } = useLoyalty();
  const [filter, setFilter] = useState<TransactionType | "all">("all");

  const filtered = filter === "all" ? transactions : transactions.filter(t => t.type === filter);

  const totalEarned = transactions.filter(t => t.points > 0).reduce((s, t) => s + t.points, 0);
  const totalRedeemed = Math.abs(transactions.filter(t => t.points < 0).reduce((s, t) => s + t.points, 0));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Transactions</h1>
        <p className="text-muted-foreground text-sm mt-1">Your complete transaction history</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="glass border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total Earned</p>
            <p className="text-2xl font-heading font-bold text-success">+{totalEarned.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Total Redeemed</p>
            <p className="text-2xl font-heading font-bold text-destructive">-{totalRedeemed.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map(f => (
          <Button
            key={f}
            variant={filter === f ? "default" : "secondary"}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize text-xs shrink-0"
          >
            {f === "all" ? "All" : typeLabels[f].label}
          </Button>
        ))}
      </div>

      <Card className="glass border-border/50">
        <CardContent className="p-0">
          <motion.div variants={container} initial="hidden" animate="show">
            {filtered.map((tx) => {
              const info = typeLabels[tx.type];
              return (
                <motion.div
                  key={tx.id}
                  variants={item}
                  className="flex items-center justify-between px-4 py-3 border-b border-border/30 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      tx.points > 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                    }`}>
                      {tx.points > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${info.color}`}>
                          {info.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${tx.points > 0 ? "text-success" : "text-destructive"}`}>
                    {tx.points > 0 ? "+" : ""}{tx.points.toLocaleString()}
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-muted-foreground text-sm">No transactions found</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
