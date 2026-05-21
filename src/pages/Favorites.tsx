import { motion } from "framer-motion";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, HeartOff } from "lucide-react";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function Favorites() {
  const { rewards, favorites, toggleFavorite, canRedeem, isGuest, user } = useLoyalty();
  const favoriteRewards = rewards.filter(r => favorites.includes(r.id));

  if (isGuest) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <HeartOff className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h2 className="font-heading text-xl font-bold">Sign up to save favorites</h2>
        <p className="text-muted-foreground text-sm mt-1">Create an account to save and manage your favorite rewards</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Favorites</h1>
        <p className="text-muted-foreground text-sm mt-1">Your saved rewards ({favoriteRewards.length})</p>
      </div>

      {favoriteRewards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Heart className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="font-heading text-lg font-bold">No favorites yet</h2>
          <p className="text-muted-foreground text-sm mt-1">Browse rewards and tap the heart icon to save them</p>
        </div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoriteRewards.map((reward) => (
            <motion.div key={reward.id} variants={item}>
              <Card className="glass border-border/50">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl bg-secondary flex items-center justify-center text-2xl shrink-0">
                    {reward.image}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-semibold text-sm truncate">{reward.name}</h3>
                    <p className="text-xs text-muted-foreground">{reward.pointsRequired.toLocaleString()} pts</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleFavorite(reward.id)}
                      className="h-8 w-8 text-destructive"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
