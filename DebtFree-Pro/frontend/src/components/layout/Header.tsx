import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { Sun, Moon, Bell, Search } from 'lucide-react';

export default function Header() {
  const { user } = useAuthStore();
  const [theme, setTheme] = React.useState<'light' | 'dark'>(() => {
    const local = localStorage.getItem('theme');
    if (local === 'dark') {
      document.documentElement.classList.add('dark');
      return 'dark';
    }
    return 'light';
  });

  const toggleTheme = () => {
    if (theme === 'light') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setTheme('dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setTheme('light');
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header className="h-16 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Welcome Message / Greeting */}
      <div>
        <h1 className="text-sm font-semibold text-slate-400 dark:text-slate-500">
          {getGreeting()},
        </h1>
        <p className="text-base font-bold text-slate-800 dark:text-slate-100">
          {user?.name || 'User'} 👋
        </p>
      </div>

      {/* Top Navbar Actions */}
      <div className="flex items-center gap-4">
        {/* Search bar */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/50 rounded-xl text-slate-400 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200">
          <Search className="h-4 w-4" />
          <input
            type="text"
            placeholder="Search transactions..."
            className="bg-transparent border-none text-xs text-slate-800 dark:text-slate-200 outline-none w-56 placeholder-slate-400"
          />
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors duration-200"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        {/* Notification Bell */}
        <button className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl border border-slate-100 dark:border-slate-800/50 relative transition-colors duration-200">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-primary rounded-full ring-2 ring-white dark:ring-slate-900" />
        </button>
      </div>
    </header>
  );
}
