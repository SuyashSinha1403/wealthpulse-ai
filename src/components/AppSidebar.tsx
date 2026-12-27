import {
  LayoutDashboard, TrendingUp, Building2, AlertTriangle,
  Settings, LogOut, ArrowDownUp, Target,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const mainNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Goal Planner", url: "/goal-planner", icon: Target },
  { title: "Investments", url: "/investments", icon: TrendingUp },
  { title: "Cash Flow", url: "/cash-flow", icon: ArrowDownUp },
  { title: "Bank Accounts", url: "/bank-accounts", icon: Building2 },
  { title: "Liabilities", url: "/liabilities", icon: AlertTriangle },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { signOut } = useAuth();

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar">
      <div className="px-5 pb-6 pt-6">
        <BrandMark />
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-1">
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-11">
                    <NavLink
                      to={item.url}
                      end={item.url === "/dashboard"}
                      className="flex items-center gap-3 rounded-full px-4 text-base font-medium transition-colors hover:bg-foreground/10"
                      activeClassName="bg-sidebar-accent font-semibold text-sidebar-accent-foreground hover:bg-sidebar-accent"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-3 p-4">
        <ThemeToggle className="self-start sm:hidden" />
        <Button variant="ghost" onClick={signOut} className="w-full justify-start gap-3 px-4 text-base">
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
