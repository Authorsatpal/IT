import React, { useEffect, useState } from 'react';
import { useSavingStore, Saving } from '../../store/savingStore';
import { Plus, Edit2, Trash2, PiggyBank, Calendar, DollarSign, X, CheckCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SavingsPage() {
  const { savings, loading, fetchSavings, addSaving, updateSaving, deleteSaving, payPremium } = useSavingStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'ONE_TIME'>('MONTHLY');
  const [type, setType] = useState<'SAVING' | 'MUTUAL_FUND' | 'HEALTH' | 'TERM' | 'OTHER'>('SAVING');
  const [total, setTotal] = useState('');

  useEffect(() => {
    fetchSavings();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setAmount('');
    setFrequency('MONTHLY');
    setType('SAVING');
    setTotal('');
    setShowModal(true);
  };

  const openEditModal = (s: Saving) => {
    setEditingId(s.id);
    setName(s.name);
    setAmount(s.amount.toString());
    setFrequency(s.frequency);
    setType(s.type);
    setTotal(s.total.toString());
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount) {
      toast.error('Policy description and amount are required');
      return;
    }

    const payload = {
      name,
      amount: parseFloat(amount),
      frequency,
      type,
      total: total ? parseFloat(total) : 0,
    };

    try {
      if (editingId) {
        await updateSaving(editingId, payload);
        toast.success('Policy / Investment updated');
      } else {
        await addSaving(payload);
        toast.success('New policy logged successfully');
      }
      setShowModal(false);
    } catch (err) {
      toast.error('Failed to save saving plan');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Remove this savings/insurance plan from database?')) {
      try {
        await deleteSaving(id);
        toast.success('Record deleted');
      } catch (err) {
        toast.error('Failed to remove record');
      }
    }
  };

  const handlePayPremium = async (id: string) => {
    try {
      await payPremium(id);
      toast.success('Premium installment logged and tracked as Investment expense!');
    } catch (err) {
      toast.error('Failed to pay premium installment');
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getFreqLabel = (f: string) => {
    const map: any = {
      DAILY: 'Daily',
      WEEKLY: 'Weekly',
      MONTHLY: 'Monthly',
      QUARTERLY: 'Quarterly',
      YEARLY: 'Yearly',
      ONE_TIME: 'One Time',
    };
    return map[f] || f;
  };

  const getTypeLabel = (t: string) => {
    const map: any = {
      SAVING: 'Savings Plan',
      MUTUAL_FUND: 'Mutual Fund SIP',
      HEALTH: 'Health Insurance',
      TERM: 'Term Insurance',
      OTHER: 'Other Investment',
    };
    return map[t] || t;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Savings & Insurance
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            Track premium timelines, recurring deposits, and policy valuations.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Policy</span>
        </button>
      </div>

      {/* Grid of Insurance and Savings Policies */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-slate-400 text-sm py-4">Fetching active schemes...</p>
        ) : savings.length === 0 ? (
          <div className="md:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-10 text-center text-slate-400">
            No policies or investments logged. Tap 'New Policy' to start tracking.
          </div>
        ) : (
          savings.map((s) => {
            const calculatedTotalValue = s.total + s.paidCount * s.amount;
            return (
              <div
                key={s.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        {getTypeLabel(s.type)}
                      </span>
                      <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mt-2.5">
                        {s.name}
                      </h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Inflows: <span className="font-semibold text-slate-500">{getFreqLabel(s.frequency)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Premium Amount
                      </span>
                      <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200 mt-1 block">
                        {formatCurrency(s.amount)}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">
                        Accumulated Valuation
                      </span>
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block text-right">
                        {formatCurrency(calculatedTotalValue)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/50 flex justify-between items-center text-xs text-slate-400 dark:text-slate-500">
                    <span>Paid Installments:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {s.paidCount} installments
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex justify-between items-center">
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEditModal(s)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Edit Policy"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Delete Policy"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handlePayPremium(s.id)}
                    className="flex items-center gap-1 px-3.5 py-2 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-primary/10 transition-all"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>Pay Premium</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 w-full max-w-md rounded-3xl shadow-xl animate-fade-in overflow-hidden">
            {/* Modal header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/50">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {editingId ? 'Modify Policy Plan' : 'Add Policy Details'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Policy Name / Investment Target
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="LIC Jeevan Anand, SIP Growth Mutual Fund, atc."
                  className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Premium Installment
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="12000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Initial Accumulated (INR)
                  </label>
                  <input
                    type="number"
                    value={total}
                    onChange={(e) => setTotal(e.target.value)}
                    placeholder="e.g. 50000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Premium Cycle
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                    <option value="QUARTERLY">Quarterly</option>
                    <option value="YEARLY">Yearly</option>
                    <option value="ONE_TIME">One Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Policy Category
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  >
                    <option value="SAVING">Savings Plan</option>
                    <option value="MUTUAL_FUND">Mutual Fund SIP</option>
                    <option value="HEALTH">Health Insurance</option>
                    <option value="TERM">Term Insurance</option>
                    <option value="OTHER">Other Investment</option>
                  </select>
                </div>
              </div>

              {/* Action buttons */}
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
                  Save Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
