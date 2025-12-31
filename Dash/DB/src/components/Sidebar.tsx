
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  LayoutDashboard, 
  BarChart, 
  Settings, 
  LogOut 
} from "lucide-react";

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
  isCollapsed: boolean;
}

const NavItem = ({ to, icon: Icon, label, isCollapsed }: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={cn(
        "nav-item",
        isActive ? "active" : "",
        isCollapsed ? "justify-center" : ""
      )}
    >
      <Icon size={20} />
      {!isCollapsed && <span>{label}</span>}
    </Link>
  );
};

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div
      className={cn(
        "h-screen bg-sidebar flex flex-col border-r transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4 h-14 border-b">
        {!isCollapsed && (
          <h2 className="text-sidebar-foreground text-lg font-medium">Dashboard</h2>
        )}
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "ml-auto p-0 h-8 w-8",
            isCollapsed ? "rotate-180" : "",
            "text-sidebar-foreground hover:bg-sidebar-accent"
          )}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      <div className="flex-1 py-4 px-2 overflow-y-auto">
        <nav className="flex flex-col gap-1">
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" isCollapsed={isCollapsed} />
          <NavItem to="/analytics" icon={BarChart} label="Analytics" isCollapsed={isCollapsed} />
          <NavItem to="/settings" icon={Settings} label="Settings" isCollapsed={isCollapsed} />
        </nav>
      </div>

      <div className="p-2 border-t">
        <button className={cn(
          "nav-item text-sidebar-foreground w-full",
          isCollapsed ? "justify-center" : ""
        )}>
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}
