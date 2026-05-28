import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Percent,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Link } from 'react-router-dom';

interface DashboardStats {
  monthlyIncome: number;
  monthlyExpenses: number;
  netBalance: number;
  totalInvested: number;
  totalPrincipal: number;
  totalRemaining: number;
  totalInterestLeft: number;
  recentExpenses: any[];
  upcomingEMIs: any[];
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, trendRes, categoryRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics/trends'),
          api.get('/analytics/category-breakdown'),
        ]);

        setStats(statsRes.data.data);
        setTrendData(trendRes.data.data);
        setCategoryData(categoryRes.data.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        {/* Top welcome */}
        <div className="h-8 w-64 skeleton" />
        
        {/* Stat cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 skeleton" />
          ))}
        </div>

        {/* Charts skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 lg:col-span-2 skeleton" />
          <div className="h-80 skeleton" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Net Monthly Balance',
      value: stats.netBalance,
      icon: Wallet,
      color: stats.netBalance >= 0 ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-500 bg-rose-500/10',
      description: 'Income minus expenses this month',
      trend: stats.netBalance >= 0 ? 'positive' : 'negative',
    },
    {
      title: 'Monthly Income',
      value: stats.monthlyIncome,
      icon: TrendingUp,
      color: 'text-blue-500 bg-blue-500/10',
      description: 'Deposits recorded this month',
    },
    {
      title: 'Monthly Expenses',
      value: stats.monthlyExpenses,
      icon: TrendingDown,
      color: 'text-amber-500 bg-amber-500/10',
      description: 'Outflow tracked this month',
    },
    {
      title: 'Total Savings & Ins',
      value: stats.totalInvested,
      icon: PiggyBank,
      color: 'text-emerald-500 bg-emerald-500/10',
      description: 'Total policy premiums paid',
    },
    {
      title: 'EMI Principal Sum',
      value: stats.totalPrincipal,
      icon: Percent,
      color: 'text-violet-500 bg-violet-500/10',
      description: 'Original principal amount sum',
    },
    {
      title: 'Debt Remaining',
      value: stats.totalRemaining,
      icon: AlertCircle,
      color: stats.totalRemaining > 0 ? 'text-rose-500 bg-rose-500/10' : 'text-emerald-500 bg-emerald-500/10',
      description: 'Total payable debt remaining',
    },
    {
      title: 'Pending Interest',
      value: stats.totalInterestLeft,
      icon: Percent,
      color: 'text-orange-500 bg-orange-500/10',
      description: 'Unpaid EMI interest projection',
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
          Financial Portfolio OS
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          Modern full-stack suite tracking liabilities, policies, and active cashflow.
        </p>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {card.title}
                </span>
                <span className={`p-2.5 rounded-xl ${card.color} flex items-center justify-center`}>
                  <Icon className="h-4.5 w-4.5" />
                </span>
              </div>
              <div className="mt-3">
                <h3 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
                  {formatCurrency(card.value)}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 truncate">
                  {card.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cashflow trends */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm lg:col-span-2 flex flex-col">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6">
            Cashflow Trends (Income vs Expenses)
          </h3>
          <div className="flex-1 min-h-[280px]">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={trendData}>
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    }}
                  />
                  <Legend iconSize={10} verticalAlign="top" height={36} />
                  <Bar dataKey="income" name="Income" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No recent transaction history to plot trend.
              </div>
            )}
          </div>
        </div>

        {/* Expense Category Pie Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6">
            Expense Categories
          </h3>
          <div className="flex-1 flex flex-col justify-center min-h-[280px]">
            {categoryData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="mt-4 space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                  {categoryData.map((cat, i) => (
                    <div key={i} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {cat.category}
                        </span>
                      </div>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {formatCurrency(cat.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Add expenses to see categories distribution.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Recent Expenses vs Upcoming EMIs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Expenses List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Recent Activity
            </h3>
            <Link
              to="/expenses"
              className="text-xs font-semibold text-primary hover:text-blue-600 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentExpenses.length > 0 ? (
              stats.recentExpenses.map((exp: any, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100/50 dark:border-slate-800/30 rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center text-xs font-bold">
                      {exp.category.charAt(0)}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {exp.title}
                      </h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {new Date(exp.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}{' '}
                        • {exp.method}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-rose-500">
                    -{formatCurrency(Number(exp.amount))}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-6">
                No recent expense transactions found.
              </p>
            )}
          </div>
        </div>

        {/* Upcoming Loan Payments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Loan & EMI Schedules
            </h3>
            <Link
              to="/emi"
              className="text-xs font-semibold text-primary hover:text-blue-600 flex items-center gap-1 transition-colors"
            >
              <span>Manage EMIs</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.upcomingEMIs.length > 0 ? (
              stats.upcomingEMIs.map((emi: any, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100/50 dark:border-slate-800/30 rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center text-xs font-extrabold">
                      {emi.paidCount}/{emi.tenure}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {emi.name}
                      </h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Due Date: <span className="font-semibold">{emi.dueDate}th of month</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                      {formatCurrency(Number(emi.emi))}
                    </span>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                      {Math.round((emi.paidCount / emi.tenure) * 100)}% paid
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-6">
                All clean. No active EMI schedules tracked.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
