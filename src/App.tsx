import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoyaltyProvider, useLoyalty } from "@/context/LoyaltyContext";
import { AppLayout } from "@/components/AppLayout";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import { DashboardRouter } from "@/components/DashboardRouter";
import Rewards from "@/pages/Rewards";
import Favorites from "@/pages/Favorites";
import Transactions from "@/pages/Transactions";
import Analytics from "@/pages/Analytics";
import POS from "@/pages/POS";
import Manage from "@/pages/Manage";
import NotFound from "@/pages/NotFound";
import { AdminRoute } from "@/components/AdminRoute";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  const { user } = useLoyalty();
  if (!user) return <Navigate to="/" replace />;
  return (
    <AppLayout>
      <Routes>
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/manage" element={<AdminRoute><Manage /></AdminRoute>} />
        <Route path="/pos" element={<POS />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
}

function AppRoutes() {
  const { user, isAuthenticated, isGuest, isAuthLoading } = useLoyalty();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">
        Loading...
      </div>
    );
  }

  const hasSession = isAuthenticated || isGuest;

  return (
    <Routes>
      <Route path="/" element={hasSession ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/forgot-password" element={hasSession ? <Navigate to="/dashboard" replace /> : <ForgotPassword />} />
      <Route path="/reset-password" element={hasSession ? <Navigate to="/dashboard" replace /> : <ResetPassword />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <LoyaltyProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <Sonner />
      </LoyaltyProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
