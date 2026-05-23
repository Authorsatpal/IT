import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { History, ShieldAlert, BadgeInfo } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/audit');
      setLogs(response.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 font-sans">
          Audit Trial logs
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
          Review state mutations, user sessions, and private record creations.
        </p>
      </div>

      {/* Logs worksheet */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 flex items-center gap-2 bg-slate-50/50 dark:bg-slate-900/50">
          <History className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            System Operations History
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase bg-slate-50/20">
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Action Type</th>
                <th className="px-6 py-3">Entity Class</th>
                <th className="px-6 py-3">Target Reference ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs font-mono">
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400 font-sans">
                    Reading system log file...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-slate-400 font-sans">
                    No mutation records logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                    <td className="px-6 py-3 text-slate-400">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.action === 'CREATE' || log.action === 'REGISTER'
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                          : log.action === 'DELETE'
                          ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                          : log.action === 'LOGIN'
                          ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-700 dark:text-slate-300">
                      {log.entity}
                    </td>
                    <td className="px-6 py-3 text-slate-400 text-[10px]">
                      {log.entityId || 'N/A'}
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
