import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Download, FileJson, FileSpreadsheet, Calendar, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    fetchReportData();
  }, [month, year]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/expenses', {
        params: {
          startDate: new Date(year, month, 1).toISOString().split('T')[0],
          endDate: new Date(year, month + 1, 0).toISOString().split('T')[0],
          limit: 100,
        },
      });
      setRecords(response.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async (type: string) => {
    try {
      toast.loading(`Preparing ${type} export...`, { id: 'export' });
      const response = await api.get(`/exports/csv`, {
        params: { type },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `debtfree-${type}-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV Downloaded successfully!', { id: 'export' });
    } catch (error) {
      console.error(error);
      toast.error('Failed to export CSV', { id: 'export' });
    }
  };

  const handleExportJSON = async () => {
    try {
      toast.loading('Preparing full database export...', { id: 'export' });
      const response = await api.get(`/exports/json`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `debtfree-full-backup-${Date.now()}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Full database backup file saved!', { id: 'export' });
    } catch (error) {
      console.error(error);
      toast.error('Failed to export JSON backup', { id: 'export' });
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Financial Statements & Reports
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
          Generate monthly worksheets and download production-grade CSV/JSON database exports.
        </p>
      </div>

      {/* Grid: Filters and Export panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Date Selector Filters */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-5 shadow-sm space-y-4 md:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            <span>Worksheet Filters</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Worksheet Month
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
              >
                {months.map((m, i) => (
                  <option key={i} value={i}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Worksheet Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Global Database Export Tools */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Download className="h-4 w-4 text-primary" />
              <span>Statement Downloads</span>
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Backup your portfolio datasets or print clean spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={() => handleExportCSV('expenses')}
              className="flex items-center justify-center gap-1 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-bold border border-slate-100 dark:border-slate-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>CSV Outflow</span>
            </button>
            <button
              onClick={() => handleExportJSON()}
              className="flex items-center justify-center gap-1 py-2 bg-primary hover:bg-blue-600 text-white rounded-xl text-[10px] font-bold shadow-md shadow-primary/10"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Full JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Detailed worksheet table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Worksheet Breakdown: {months[month]} {year}
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {records.length} outflows recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase bg-slate-50/20">
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Source/Category</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Method</th>
                <th className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    Building worksheet ledger...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-400">
                    No matching activity recorded this month.
                  </td>
                </tr>
              ) : (
                records.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                    <td className="px-6 py-3 text-slate-400">
                      {new Date(r.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-3 font-semibold text-primary">
                      {r.category}
                    </td>
                    <td className="px-6 py-3 text-slate-700 dark:text-slate-300 font-medium">
                      {r.title}
                    </td>
                    <td className="px-6 py-3 text-slate-500 dark:text-slate-400">
                      {r.method}
                    </td>
                    <td className="px-6 py-3 text-right font-extrabold text-slate-800 dark:text-slate-100">
                      {formatCurrency(Number(r.amount))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
