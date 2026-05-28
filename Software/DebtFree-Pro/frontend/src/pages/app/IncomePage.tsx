import React, { useEffect, useState } from 'react';
import { useIncomeStore, Income } from '../../store/incomeStore';
import { Plus, Edit2, Trash2, ArrowUpCircle, Calendar, DollarSign, X, Check, ArrowRightLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function IncomePage() {
  const { incomeList, loading, fetchIncome, addIncome, updateIncome, deleteIncome } = useIncomeStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'RECURRING' | 'ONE_TIME'>('RECURRING');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchIncome();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setSource('');
    setAmount('');
    setType('RECURRING');
    setDate(new Date().toISOString().split('T')[0]);
    setShowModal(true);
  };

  const openEditModal = (income: Income) => {
    setEditingId(income.id);
    setSource(income.source);
    setAmount(income.amount.toString());
    setType(income.type);
    setDate(new Date(income.date).toISOString().split('T')[0]);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !amount || !date) {
      toast.error('All fields are required');
      return;
    }

    const payload = {
      source,
      amount: parseFloat(amount),
      type,
      date,
    };

    try {
      if (editingId) {
        await updateIncome(editingId, payload);
        toast.success('Income transaction updated');
      } else {
        await addIncome(payload);
        toast.success('New income source added');
      }
      setShowModal(false);
    } catch (err) {
      toast.error('Failed to save income record');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this income record?')) {
      try {
        await deleteIncome(id);
        toast.success('Income record deleted');
      } catch (err) {
        toast.error('Failed to remove transaction');
      }
    }
  };

  const totalSum = incomeList.reduce((acc, curr) => acc + curr.amount, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Income Streams
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            Log and review payrolls, dividend entries, and recurring inflows.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Inflow</span>
        </button>
      </div>

      {/* Overview Stat box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <span className="p-3.5 bg-emerald-500/10 text-emerald-500 rounded-2xl">
            <ArrowUpCircle className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Cumulative Inflows
            </p>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              {formatCurrency(totalSum)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Income List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                <th className="px-6 py-4">Source</th>
                <th className="px-6 py-4">Category / Type</th>
                <th className="px-6 py-4">Entry Date</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    Retrieving cash inflows...
                  </td>
                </tr>
              ) : incomeList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-400">
                    No active income logs. Start by adding a stream!
                  </td>
                </tr>
              ) : (
                incomeList.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">
                      {inc.source}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        inc.type === 'RECURRING'
                          ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400'
                          : 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                      }`}>
                        {inc.type === 'RECURRING' ? 'Recurring' : 'One Time'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {new Date(inc.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(inc.amount)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(inc)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-primary dark:hover:text-primary rounded-lg transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(inc.id)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal / Dialog for Add & Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 w-full max-w-md rounded-3xl shadow-xl animate-fade-in overflow-hidden">
            {/* Modal header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/50">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {editingId ? 'Modify Income Stream' : 'Record New Income'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal body Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Source Description
                </label>
                <input
                  type="text"
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="Monthly Salary, Trading Profit, etc."
                  className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="85000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Deposit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Flow Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('RECURRING')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      type === 'RECURRING'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    Recurring
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('ONE_TIME')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      type === 'ONE_TIME'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    One Time
                  </button>
                </div>
              </div>

              {/* Modal actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-blue-600 text-white font-semibold text-xs rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
