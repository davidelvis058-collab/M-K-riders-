import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../types";
import { auth } from "../firebase";
import { 
  Menu, X, Home, Users, Shield, DollarSign, 
  Calendar, Image as ImageIcon, BookOpen, LogOut,
  User as UserIcon, Bell, Star, FileText
} from "lucide-react";
import { cn } from "../lib/utils";

interface NavItemProps {
  icon: any;
  label: string;
  active?: boolean;
  onClick: () => void;
  collapsed?: boolean;
}

const NavItem = ({ icon: Icon, label, active, onClick, collapsed }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-accent text-primary shadow-[0_0_15px_rgba(0,212,255,0.3)]" 
        : "text-white/60 hover:bg-white/5 hover:text-white"
    )}
  >
    <Icon className={cn("w-5 h-5 shrink-0", active ? "text-primary" : "group-hover:text-accent")} />
    {!collapsed && <span className="font-medium whitespace-nowrap">{label}</span>}
  </button>
);

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: UserProfile | null;
}

export function Sidebar({ activeTab, setActiveTab, profile }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'leaders', label: 'Leaders', icon: Star },
    { id: 'finances', label: 'Finances', icon: DollarSign },
    { id: 'activities', label: 'Activities', icon: Calendar },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'constitution', label: 'Constitution', icon: FileText },
  ];

  if (profile?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin', icon: Shield });
  }

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-primary border-r border-white/10 transition-all duration-300 z-50 flex flex-col",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center font-bold text-primary">MK</div>
            <span className="text-white font-bold text-lg tracking-tight">Riders Hub</span>
          </motion.div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg hover:bg-white/5 text-white/60 hover:text-white"
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeTab === item.id}
            onClick={() => setActiveTab(item.id)}
            collapsed={isCollapsed}
          />
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-white/10">
        <NavItem
          icon={LogOut}
          label="Logout"
          onClick={handleLogout}
          collapsed={isCollapsed}
        />
      </div>
    </aside>
  );
}
