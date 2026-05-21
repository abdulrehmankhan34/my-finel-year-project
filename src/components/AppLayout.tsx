import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useLoyalty } from "@/context/LoyaltyContext";
import { Bell, LogOut, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, isGuest, isAdmin, logout } = useLoyalty();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    window.setTimeout(() => navigate("/", { replace: true }), 300);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-card flex items-center justify-between border-b border-border px-4 md:px-6 shrink-0">
            <div className="flex items-center gap-3 w-full max-w-[520px]">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Search Customers & Products..."
                  className="pl-9 bg-secondary border-input h-9"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isGuest && (
                <span className="text-xs text-muted-foreground hidden sm:inline">Guest mode</span>
              )}
              {isAdmin && !isGuest && (
                <span className="text-xs font-medium text-primary hidden sm:inline">Admin</span>
              )}
              <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8">
                <Bell className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground"
                  >
                    {user?.name?.charAt(0) || "?"}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel>
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground font-normal">
                      {isGuest ? "Guest session" : user?.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
