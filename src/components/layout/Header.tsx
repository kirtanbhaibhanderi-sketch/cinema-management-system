import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { Page } from '../../types';

const pageTitles: Record<Page, string> = {
  dashboard: 'Dashboard',
  cinemas: 'Cinema Properties',
  screens: 'Screen Management',
  movies: 'Movie Catalog',
  shows: 'Show Schedules',
  booking: 'Book Tickets',
  bookings: 'All Bookings',
  coupons: 'Coupons & Discounts',
  staff: 'Staff Management',
  attendance: 'Attendance',
  payroll: 'Payroll',
  inventory: 'Inventory',
  expenses: 'Expenses',
  accounting: 'Accounting',
  reports: 'Reports & Analytics',
  'audit-logs': 'Audit Logs',
  settings: 'Settings',
};

interface HeaderProps {
  currentPage: Page;
  onMobileMenuOpen: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onMobileMenuOpen }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onMobileMenuOpen}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{pageTitles[currentPage]}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Quick search..."
            className="bg-transparent text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none w-40"
          />
        </div>
        <button className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
      </div>
    </header>
  );
};
