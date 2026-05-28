import React, { useEffect, useState } from 'react';
import { useLenderStore, Lender } from '../../store/lenderStore';
import { Plus, Edit2, Trash2, Calendar, Percent, ShieldCheck, Undo2, X, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EMIPage() {
  const { lenders, loading, fetchLenders, addLender, updateLender, deleteLender, payEMI, undoEMI, forecloseLender } = useLenderStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [emi, setEmi] = useState('');
  const [tenure, setTenure] = useState('');
  const [dueDate, setDueDate] = useState('5');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchLenders();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setPrincipal('');
    setRate('');
    setEmi('');
    setTenure('');
    setDueDate('5');
    setStartDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setShowModal(true);
  };

  const openEditModal = (l: Lender) => {
    setEditingId(l.id);
    setName(l.name);
    setPrincipal(l.principal.toString());
    setRate(l.rate.toString());
    setEmi(l.emi.toString());
    setTenure(l.tenure.toString());
    setDueDate(l.dueDate.toString());
    setStartDate(new Date(l.startDate).toISOString().split('T')[0]);
    setNotes(l.notes || '');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !principal || !rate || !emi || !tenure) {
      toast.error('Please enter all required loan terms');
      return;
    }

    const payload = {
      name,
      principal: parseFloat(principal),
      rate: parseFloat(rate),
      emi: parseFloat(emi),
      tenure: parseInt(tenure),
      dueDate: parseInt(dueDate),
      startDate,
      notes: notes || undefined,
    };

    try {
      if (editingId) {
        await updateLender(editingId, payload);
        toast.success('Loan agreement updated');
      } else {
        await addLender(payload);
        toast.success('New loan contract logged');
      }
      setShowModal(false);
    } catch (err) {
      toast.error('Failed to save loan info');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this loan contract from records?')) {
      try {
        await deleteLender(id);
        toast.success('Loan deleted successfully');
      } catch (err) {
        toast.error('Failed to remove lender');
      }
    }
  };

  const handlePay = async (id: string) => {
    try {
      await payEMI(id);
      toast.success('EMI payment recorded successfully!');
    } catch (err) {
      toast.error('Failed to track EMI payment');
    }
  };

  const handleUndo = async (id: string) => {
    try {
      await undoEMI(id);
      toast.success('EMI payment undone successfully');
    } catch (err) {
      toast.error('Failed to undo EMI payment');
    }
  };

  const handleForeclose = async (id: string) => {
    if (window.confirm('This will record the full outstanding payment as paid today. Proceed?')) {
      try {
        await forecloseLender(id);
        toast.success('Loan contract closed and settled');
      } catch (err) {
        toast.error('Failed to foreclose loan');
      }
    }
  };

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
            EMI & Debt Manager
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            Log principal, interest rates, tenure schedules, and foreclosure details.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Loan Contract</span>
        </button>
      </div>

      {/* Main Grid for active lender cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <p className="text-slate-400 text-sm py-4">Retrieving active loan files...</p>
        ) : lenders.length === 0 ? (
          <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-8 text-center text-slate-400">
            No active loan contracts. Add a lender to track your debt schedules.
          </div>
        ) : (
          lenders.map((l) => {
            const isSettled = l.paidCount >= l.tenure;
            const progress = (l.paidCount / l.tenure) * 100;
            const remainingPrincipal = l.principal - (l.principal / l.tenure) * l.paidCount;

            return (
              <div
                key={l.id}
                className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden ${
                  isSettled ? 'border-emerald-500/20 bg-emerald-500/[0.01]' : ''
                }`}
              >
                {isSettled && (
                  <span className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-500/10 text-emerald-500 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-500/20">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Settled</span>
                  </span>
                )}

                <div>
                  <div className="flex justify-between items-start pr-16">
                    <div>
                      <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                        {l.name}
                      </h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Due Date: <span className="font-semibold">{l.dueDate}th of month</span>
                      </p>
                    </div>
                  </div>

                  {/* Private notes */}
                  {l.notes && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 italic bg-slate-50/50 dark:bg-slate-800/20 p-2.5 rounded-xl border border-slate-100/30">
                      {l.notes}
                    </p>
                  )}

                  {/* Financial items */}
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Principal Sum
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {formatCurrency(l.principal)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Interest rate
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1 block flex items-center gap-0.5">
                        {l.rate}% <span className="text-[10px] text-slate-400">p.a.</span>
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Monthly EMI
                      </span>
                      <span className="text-sm font-extrabold text-primary mt-1 block">
                        {formatCurrency(l.emi)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 dark:text-slate-500">
                        Repayments: <span className="font-bold text-slate-700 dark:text-slate-300">{l.paidCount}/{l.tenure} months</span>
                      </span>
                      <span className="font-extrabold text-primary">{Math.round(progress)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-wrap gap-2 justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEditModal(l)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Edit Terms"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(l.id)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Delete Loan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {!isSettled && (
                    <div className="flex gap-2">
                      {l.paidCount > 0 && (
                        <button
                          onClick={() => handleUndo(l.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-400 font-semibold text-xs rounded-xl border border-slate-100 dark:border-slate-800/50 transition-all"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          <span>Undo</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleForeclose(l.id)}
                        className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs rounded-xl border border-amber-500/20 transition-colors"
                      >
                        Foreclose
                      </button>
                      <button
                        onClick={() => handlePay(l.id)}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-primary/10 transition-all"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span>Pay EMI</span>
                      </button>
                    </div>
                  )}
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
                {editingId ? 'Modify Loan Agreement' : 'New Loan Contract'}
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
                  Lender name / Bank
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="SBI Car Loan, Personal Loan, Home Loan, etc."
                  className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Principal Amount
                  </label>
                  <input
                    type="number"
                    required
                    value={principal}
                    onChange={(e) => setPrincipal(e.target.value)}
                    placeholder="500000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Interest rate (% p.a.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    placeholder="9.2"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    EMI Payable
                  </label>
                  <input
                    type="number"
                    required
                    value={emi}
                    onChange={(e) => setEmi(e.target.value)}
                    placeholder="12000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Tenure (Months)
                  </label>
                  <input
                    type="number"
                    required
                    value={tenure}
                    onChange={(e) => setTenure(e.target.value)}
                    placeholder="36"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    EMI Due Day
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="5"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Repayment Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Private Notes
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Private terms details, collateral info, etc."
                    rows={2}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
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
                  Save Loan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
