import { LayoutDashboard, Gift, Users, Heart, Receipt, BarChart3, CreditCard, Sparkles } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLoyalty } from "@/context/LoyaltyContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const mainNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, adminOnly: false, adminLabel: "Admin Home" },
  { title: "Rewards", url: "/rewards", icon: Gift, adminOnly: false },
  { title: "Manage", url: "/manage", icon: Users, adminOnly: true },
  { title: "Favorites", url: "/favorites", icon: Heart, adminOnly: false },
  { title: "Transactions", url: "/transactions", icon: Receipt, adminOnly: false },
  { title: "Analytics", url: "/analytics", icon: BarChart3, adminOnly: false },
  { title: "POS Simulator", url: "/pos", icon: CreditCard, adminOnly: false },
];

export function AppSidebar() {
  const { isAdmin } = useLoyalty();
  const visibleNav = mainNav.filter((item) => !item.adminOnly || isAdmin);

  const getNavTitle = (item: (typeof mainNav)[number]) => {
    if (isAdmin && "adminLabel" in item && item.adminLabel) return item.adminLabel;
    return item.title;
  };

  return (
    <Sidebar collapsible="none" className="w-[120px] shrink-0 border-r border-sidebar-border">
      <SidebarContent className="h-full">
        <SidebarGroup className="flex h-full flex-col">
          <SidebarGroupLabel className="mb-2 h-auto flex flex-col items-center px-3 py-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-md shadow-primary/25">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <p className="text-center text-[13px] font-bold leading-snug text-gradient">XE Loyalty</p>
          </SidebarGroupLabel>

          <SidebarGroupContent className="flex-1 border-t border-sidebar-border/80 pt-3">
            <SidebarMenu className="space-y-5">
              {visibleNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <NavLink
                    to={item.url}
                    end
                    className="flex w-full flex-col items-center justify-center gap-2 px-1 py-1 text-sidebar-foreground hover:text-primary transition-colors"
                    activeClassName="text-primary font-medium"
                  >
                    <item.icon className="h-7 w-7 shrink-0 text-info" />
                    <span className="max-w-[108px] text-[11px] font-medium leading-tight text-center">{getNavTitle(item)}</span>
                  </NavLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
