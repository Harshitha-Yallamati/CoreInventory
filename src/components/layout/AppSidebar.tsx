import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Settings,
  User,
  LogOut,
  Layers,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import logoUrl from "@/logoci.svg";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Operations", url: "/operations", icon: Layers },
  { title: "Products", url: "/products", icon: Package },
  { title: "Move History", url: "/move-history", icon: ArrowLeftRight },
  { title: "Settings", url: "/settings", icon: Settings },
];

const profileItems = [
  { title: "My Profile", url: "/profile", icon: User },
];

function NavSection({
  label,
  items,
  collapsed,
  currentPath,
}: {
  label: string;
  items: typeof mainItems;
  collapsed: boolean;
  currentPath: string;
}) {
  return (
    <SidebarGroup>
      {!collapsed && (
        <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest px-3 mb-1">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const active =
              item.url === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.url);
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <NavLink
                    to={item.url}
                    end={item.url === "/"}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors duration-150 ${
                      active
                        ? "bg-white/10 text-white font-medium"
                        : "text-sidebar-foreground hover:text-white hover:bg-white/5"
                    }`}
                    activeClassName=""
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.title}</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <div className="px-4 py-4 flex items-center gap-2">
        <div className="h-7 w-7 flex items-center justify-center">
          <img src={logoUrl} alt="CoreInventory" className="h-full w-full object-contain" />
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold text-white tracking-tight">
            CoreInventory
          </span>
        )}
      </div>

      <SidebarContent className="px-2 gap-1">
        <NavSection
          label="Menu"
          items={mainItems}
          collapsed={collapsed}
          currentPath={currentPath}
        />
      </SidebarContent>

      <SidebarFooter className="px-2 pb-3">
        <NavSection
          label="Account"
          items={profileItems}
          collapsed={collapsed}
          currentPath={currentPath}
        />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:text-white hover:bg-white/5 transition-colors duration-150 w-full"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Logout</span>}
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
