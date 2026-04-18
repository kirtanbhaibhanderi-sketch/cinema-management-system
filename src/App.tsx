import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/auth/LoginPage';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { CinemasPage } from './pages/cinemas/CinemasPage';
import { ScreensPage } from './pages/screens/ScreensPage';
import { MoviesPage } from './pages/movies/MoviesPage';
import { ShowsPage } from './pages/shows/ShowsPage';
import { BookingPage } from './pages/booking/BookingPage';
import { BookingsListPage } from './pages/bookings/BookingsListPage';
import { StaffPage } from './pages/staff/StaffPage';
import { AttendancePage } from './pages/staff/AttendancePage';
import { PayrollPage } from './pages/staff/PayrollPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { ExpensesPage } from './pages/expenses/ExpensesPage';
import { AccountingPage } from './pages/accounting/AccountingPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { CouponsPage } from './pages/coupons/CouponsPage';
import { AuditLogsPage } from './pages/audit/AuditLogsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { Page } from './types';

export default function App() {
  const { user, profile, loading, signOut } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto" />
          <p className="text-slate-500 text-sm mt-3">Loading CineMax...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage />;
      case 'cinemas': return <CinemasPage />;
      case 'screens': return <ScreensPage />;
      case 'movies': return <MoviesPage />;
      case 'shows': return <ShowsPage />;
      case 'booking': return <BookingPage />;
      case 'bookings': return <BookingsListPage />;
      case 'staff': return <StaffPage />;
      case 'attendance': return <AttendancePage />;
      case 'payroll': return <PayrollPage />;
      case 'inventory': return <InventoryPage />;
      case 'expenses': return <ExpensesPage />;
      case 'accounting': return <AccountingPage />;
      case 'reports': return <ReportsPage />;
      case 'coupons': return <CouponsPage />;
      case 'audit-logs': return <AuditLogsPage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onSignOut={signOut}
        userName={profile?.full_name || user.email?.split('@')[0] || 'Admin'}
        userRole={profile?.role || 'admin'}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header currentPage={currentPage} onMobileMenuOpen={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
