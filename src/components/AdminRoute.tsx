import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, isGuest } = useLoyalty();

  if (!user) return <Navigate to="/" replace />;
  if (isGuest) return <Navigate to="/dashboard" replace />;

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <Card className="max-w-md w-full border-border">
          <CardContent className="pt-6 text-center space-y-3">
            <ShieldAlert className="h-12 w-12 text-destructive mx-auto" />
            <h2 className="font-heading text-xl font-semibold">Admin access required</h2>
            <p className="text-sm text-muted-foreground">
              The Manage panel is only available to administrators. Contact your store admin if you need access.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
