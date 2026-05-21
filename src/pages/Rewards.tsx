import { useState } from "react";
import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Reward, TIER_COLORS } from "@/types/loyalty";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Lock, Search, Filter, Gift } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const categories = ["All", "Food & Drink", "Gift Cards", "Cashback", "Entertainment", "Wellness", "Travel", "Shopping", "Membership"];

export default function Rewards() {
  const { rewards, user, canRedeem, redeemReward, toggleFavorite, isFavorite, isGuest } = useLoyalty();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [confirmReward, setConfirmReward] = useState<Reward | null>(null);

  const filtered = rewards.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || r.category === category;
    return matchSearch && matchCat;
  });

  const handleRedeem = async () => {
    if (confirmReward) {
      await redeemReward(confirmReward.id);
      setConfirmReward(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Rewards</h1>
        <p className="text-muted-foreground text-sm mt-1">Browse and redeem your rewards</p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search rewards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map(cat => (
          <Button
            key={cat}
            variant={category === cat ? "default" : "secondary"}
            size="sm"
            onClick={() => setCategory(cat)}
            className="shrink-0 text-xs"
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Rewards Grid */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((reward) => {
          const eligible = canRedeem(reward);
          const fav = isFavorite(reward.id);
          return (
            <motion.div key={reward.id} variants={item}>
              <Card className="glass border-border/50 overflow-hidden group hover:border-primary/30 transition-all">
                <CardContent className="p-0">
                  <div className="h-32 bg-secondary flex items-center justify-center text-4xl relative">
                    {reward.image}
                    <button
                      onClick={() => toggleFavorite(reward.id)}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/80 flex items-center justify-center hover:bg-background transition"
                    >
                      <Heart className={`h-4 w-4 ${fav ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
                    </button>
                    {reward.tierRequired && (
                      <Badge className="absolute top-2 left-2 text-xs" variant="secondary">
                        <Lock className="h-3 w-3 mr-1" />
                        {reward.tierRequired}+
                      </Badge>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-heading font-semibold text-sm">{reward.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{reward.description}</p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-bold text-primary">{reward.pointsRequired.toLocaleString()} pts</span>
                      <Button
                        size="sm"
                        disabled={!eligible}
                        onClick={() => setConfirmReward(reward)}
                        className="text-xs h-8"
                      >
                        {isGuest ? "Sign Up" : eligible ? "Redeem" : "Not Eligible"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Gift className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No rewards found</p>
        </div>
      )}

      {/* Redeem Dialog */}
      <Dialog open={!!confirmReward} onOpenChange={() => setConfirmReward(null)}>
        <DialogContent className="glass">
          <DialogHeader>
            <DialogTitle className="font-heading">Confirm Redemption</DialogTitle>
            <DialogDescription>
              Redeem <strong>{confirmReward?.name}</strong> for{" "}
              <strong>{confirmReward?.pointsRequired.toLocaleString()} points</strong>?
              {user && (
                <span className="block mt-1">
                  Remaining balance: {((user.points || 0) - (confirmReward?.pointsRequired || 0)).toLocaleString()} pts
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmReward(null)}>Cancel</Button>
            <Button onClick={handleRedeem}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

