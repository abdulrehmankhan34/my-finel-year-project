import { useLoyalty } from "@/context/LoyaltyContext";
import Dashboard from "@/pages/Dashboard";
import AdminDashboard from "@/pages/AdminDashboard";

/** Admin sees program overview; customer/guest see personal dashboard. */
export function DashboardRouter() {
  const { isAdmin, isGuest } = useLoyalty();

  if (isAdmin && !isGuest) {
    return <AdminDashboard />;
  }

  return <Dashboard />;
}
