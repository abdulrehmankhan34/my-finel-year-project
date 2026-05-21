import { useState } from "react";
import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, ShoppingBag } from "lucide-react";

const stores = ["XE Electronics", "XE Café", "XE Fashion", "XE Grocery", "XE Sports", "XE Books"];

export default function POS() {
  const { simulatePurchase, user, isGuest } = useLoyalty();
  const [amount, setAmount] = useState("");
  const [store, setStore] = useState(stores[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    await simulatePurchase(num, store);
    setAmount("");
  };

  const pointsPreview = parseFloat(amount) > 0 ? Math.floor(parseFloat(amount) * 10) : 0;

  if (isGuest) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <CreditCard className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h2 className="font-heading text-xl font-bold">Sign in to use POS</h2>
        <p className="text-muted-foreground text-sm mt-1">Log in to simulate purchases and earn points</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-bold">POS Simulator</h1>
        <p className="text-muted-foreground text-sm mt-1">Simulate a purchase to earn loyalty points</p>
      </div>

      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="text-base font-heading flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            New Transaction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">Store</Label>
              <div className="grid grid-cols-2 gap-2">
                {stores.map(s => (
                  <Button
                    key={s}
                    type="button"
                    variant={store === s ? "default" : "secondary"}
                    size="sm"
                    onClick={() => setStore(s)}
                    className="text-xs"
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm">Purchase Amount ($)</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0"
                step="0.01"
                className="bg-secondary border-border text-lg font-heading"
              />
            </div>

            {pointsPreview > 0 && (
              <div className="rounded-lg bg-primary/10 p-3 text-center">
                <p className="text-xs text-muted-foreground">You'll earn</p>
                <p className="text-2xl font-heading font-bold text-primary">{pointsPreview} points</p>
                <p className="text-xs text-muted-foreground">($1 = 10 points)</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!amount || parseFloat(amount) <= 0}>
              <CreditCard className="h-4 w-4 mr-2" />
              Process Transaction
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="glass border-border/50">
        <CardContent className="p-4 text-center">
          <p className="text-xs text-muted-foreground">Current Balance</p>
          <p className="text-3xl font-heading font-bold text-gradient">{user?.points.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">points</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
