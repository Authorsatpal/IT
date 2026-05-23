import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  LayoutDashboard,
  ArrowUpCircle,
  CreditCard,
  Percent,
  PiggyBank,
  Users,
  Calculator,
  FileBarChart2,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

export default function Sidebar({ isCollapsed, toggleCollapse }: SidebarProps) {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/income', icon: ArrowUpCircle, label: 'Income Manager' },
    { to: '/expenses', icon: CreditCard, label: 'Expenses' },
    { to: '/emi', icon: Percent, label: 'EMI Manager' },
    { to: '/cards', icon: CreditCard, label: 'Credit Cards' },
    { to: '/savings', icon: PiggyBank, label: 'Savings & Ins' },
    { to: '/p2p', icon: Users, label: 'P2P Loans' },
    { to: '/calculators', icon: Calculator, label: 'Calculators' },
    { to: '/reports', icon: FileBarChart2, label: 'Reports' },
    { to: '/audit', icon: History, label: 'Audit Logs' },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800/50 flex flex-col transition-all duration-300 z-30`}
      style={{ width: isCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
    >
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800/50">
        {!isCollapsed && (
          <div className="flex items-center gap-2 font-bold text-lg text-primary select-none">
            <span className="p-1.5 bg-primary/10 rounded-xl text-primary flex items-center justify-center">
              <TrendingDown className="h-5 w-5" />
            </span>
            <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              DebtFree
            </span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-full flex justify-center">
            <span className="p-1.5 bg-primary/10 rounded-xl text-primary flex items-center justify-center">
              <TrendingDown className="h-5 w-5" />
            </span>
          </div>
        )}
        <button
          onClick={toggleCollapse}
          className="hidden md:flex p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg transition-colors"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-primary dark:hover:text-primary font-medium'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span className="text-sm">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* User profile & Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/50 space-y-3">
        {!isCollapsed && user && (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-primary/10 text-primary font-bold rounded-xl flex items-center justify-center text-sm border border-primary/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-rose-50 hover:bg-rose-100/75 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl text-sm font-semibold transition-all duration-200"
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
