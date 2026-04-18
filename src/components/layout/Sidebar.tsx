import React from 'react';
import {
  Film,
  LayoutDashboard,
  Building2,
  MonitorPlay,
  Clapperboard,
  Calendar,
  Ticket,
  Users,
  ClipboardList,
  Wallet,
  Package,
  Receipt,
  BarChart3,
  Calculator,
  Tag,
  Shield,
  Settings,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import { Page } from '../../types';

interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
  group?: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Overview' },
  { id: 'cinemas', label: 'Cinemas', icon: <Building2 className="w-4 h-4" />, group: 'Properties' },
  { id: 'screens', label: 'Screens', icon: <MonitorPlay className="w-4 h-4" />, group: 'Properties' },
  { id: 'movies', label: 'Movies', icon: <Clapperboard className="w-4 h-4" />, group: 'Content' },
  { id: 'shows', label: 'Show Schedules', icon: <Calendar className="w-4 h-4" />, group: 'Content' },
  { id: 'booking', label: 'Book Tickets', icon: <Ticket className="w-4 h-4" />, group: 'Ticketing' },
  { id: 'bookings', label: 'All Bookings', icon: <ClipboardList className="w-4 h-4" />, group: 'Ticketing' },
  { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" />, group: 'Ticketing' },
  { id: 'staff', label: 'Staff', icon: <Users className="w-4 h-4" />, group: 'HR' },
  { id: 'attendance', label: 'Attendance', icon: <ClipboardList className="w-4 h-4" />, group: 'HR' },
  { id: 'payroll', label: 'Payroll', icon: <Wallet className="w-4 h-4" />, group: 'HR' },
  { id: 'inventory', label: 'Inventory', icon: <Package className="w-4 h-4" />, group: 'Operations' },
  { id: 'expenses', label: 'Expenses', icon: <Receipt className="w-4 h-4" />, group: 'Finance' },
  { id: 'accounting', label: 'Accounting', icon: <Calculator className="w-4 h-4" />, group: 'Finance' },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" />, group: 'Analytics' },
  { id: 'audit-logs', label: 'Audit Logs', icon: <Shield className="w-4 h-4" />, group: 'System' },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, group: 'System' },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onSignOut: () => void;
  userName: string;
  userRole: string;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  onSignOut,
  userName,
  userRole,
  isMobileOpen,
  onMobileClose,
}) => {
  const groups = Array.from(new Set(navItems.map(n => n.group)));

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col bg-slate-900 border-r border-slate-800 transition-transform duration-300
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between px-4 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm leading-tight">CineMax</h1>
              <p className="text-slate-500 text-xs">Management System</p>
            </div>
          </div>
          <button onClick={onMobileClose} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {groups.map(group => (
            <div key={group}>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-1">{group}</p>
              <div className="space-y-0.5">
                {navItems.filter(n => n.group === group).map(item => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { onNavigate(item.id); onMobileClose(); }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 group ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        {item.label}
                      </div>
                      {isActive && <ChevronRight className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{userName}</p>
              <p className="text-xs text-slate-400 capitalize">{userRole.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            onClick={onSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};
