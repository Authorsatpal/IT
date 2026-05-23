import React, { useEffect, useState } from 'react';
import { useP2PStore, P2PLoan } from '../../store/p2pStore';
import { Plus, Edit2, Trash2, ArrowUpRight, ArrowDownRight, RefreshCcw, Calendar, Check, X, ShieldAlert, BadgeInfo } from 'lucide-react';
import toast from 'react-hot-toast';

export default function P2PPage() {
  const { loans, loading, fetchLoans, addLoan, updateLoan, deleteLoan, addRepayment, settleLoan } = useP2PStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [category, setCategory] = useState<'LENT' | 'BORROWED'>('LENT');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [returnDate, setReturnDate] = useState('');
  const [loanType, setLoanType] = useState<'INTEREST_FREE' | 'INTEREST_BASED'>('INTEREST_FREE');
  const [rate, setRate] = useState('0');
  const [rateType, setRateType] = useState<'MONTH' | 'YEAR'>('MONTH');

  // Repayment Trigger state
  const [repayCardId, setRepayCardId] = useState<string | null>(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [repayDate, setRepayDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchLoans();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setCategory('LENT');
    setName('');
    setMobile('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setReturnDate('');
    setLoanType('INTEREST_FREE');
    setRate('0');
    setRateType('MONTH');
    setShowModal(true);
  };

  const openEditModal = (l: P2PLoan) => {
    setEditingId(l.id);
    setCategory(l.category);
    setName(l.name);
    setMobile(l.mobile || '');
    setAmount(l.amount.toString());
    setDate(new Date(l.date).toISOString().split('T')[0]);
    setReturnDate(l.returnDate ? new Date(l.returnDate).toISOString().split('T')[0] : '');
    setLoanType(l.loanType);
    setRate(l.rate.toString());
    setRateType(l.rateType);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount || !date) {
      toast.error('All standard parameters are required');
      return;
    }

    const payload = {
      category,
      name,
      mobile: mobile || undefined,
      amount: parseFloat(amount),
      date,
      returnDate: returnDate || undefined,
      loanType,
      rate: loanType === 'INTEREST_BASED' ? parseFloat(rate) : 0,
      rateType,
    };

    try {
      if (editingId) {
        await updateLoan(editingId, payload);
        toast.success('P2P loan details updated');
      } else {
        await addLoan(payload);
        toast.success('New P2P loan registered');
      }
      setShowModal(false);
    } catch (err) {
      toast.error('Failed to save P2P loan details');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this P2P loan log?')) {
      try {
        await deleteLoan(id);
        toast.success('Loan deleted');
      } catch (err) {
        toast.error('Failed to remove loan');
      }
    }
  };

  const handleRepay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayCardId || !repayAmount || !repayDate) return;

    try {
      await addRepayment(repayCardId, parseFloat(repayAmount), repayDate);
      toast.success('Repayment installment saved successfully');
      setRepayCardId(null);
      setRepayAmount('');
    } catch (err) {
      toast.error('Failed to submit repayment installment');
    }
  };

  const handleSettle = async (id: string) => {
    if (window.confirm('Settle this loan completely and mark as settled?')) {
      try {
        await settleLoan(id);
        toast.success('Loan marked as fully settled');
      } catch (err) {
        toast.error('Failed to settle loan');
      }
    }
  };

  const calculateInterestOutstanding = (loan: P2PLoan) => {
    if (loan.loanType === 'INTEREST_FREE' || loan.status === 'SETTLED') return 0;

    const startDate = new Date(loan.date);
    const currentDate = new Date();
    const diffTime = Math.max(0, currentDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const totalRepaid = loan.repayments.reduce((s, r) => s + r.amount, 0);
    const principalBalance = Math.max(0, loan.amount - totalRepaid);

    let interest = 0;
    if (loan.rateType === 'MONTH') {
      const months = diffDays / 30;
      interest = principalBalance * (loan.rate / 100) * months;
    } else {
      const years = diffDays / 365;
      interest = principalBalance * (loan.rate / 100) * years;
    }

    return Math.max(0, interest);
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
            P2P Loan Ledger
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            Lend/borrow tracker featuring automated simple interest engines and history logs.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New P2P Loan</span>
        </button>
      </div>

      {/* Main Grid container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <p className="text-slate-400 text-sm py-4">Fetching P2P log files...</p>
        ) : loans.length === 0 ? (
          <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-10 text-center text-slate-400">
            No P2P loan activities tracked. Start by clicking 'New P2P Loan'!
          </div>
        ) : (
          loans.map((loan) => {
            const isSettled = loan.status === 'SETTLED';
            const totalRepaid = loan.repayments.reduce((s, r) => s + r.amount, 0);
            const interestOutstanding = calculateInterestOutstanding(loan);
            const totalOutstanding = Math.max(0, loan.amount - totalRepaid + interestOutstanding);

            return (
              <div
                key={loan.id}
                className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden ${
                  isSettled ? 'border-emerald-500/20 bg-emerald-500/[0.01]' : ''
                }`}
              >
                {/* Badge status */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    loan.category === 'LENT'
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                  }`}>
                    {loan.category === 'LENT' ? 'Lent Out' : 'Borrowed'}
                  </span>
                  {isSettled && (
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Check className="h-3 w-3" /> Settled
                    </span>
                  )}
                </div>

                <div>
                  {/* Name and Mobile */}
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      {loan.name}
                    </h3>
                    {loan.mobile && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Mobile: <span className="font-semibold">{loan.mobile}</span>
                      </p>
                    )}
                  </div>

                  {/* Financial overview */}
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Initial Principal
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {formatCurrency(loan.amount)}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Outstanding Interest
                      </span>
                      <span className="text-sm font-bold text-amber-500 mt-1 block">
                        {loan.loanType === 'INTEREST_BASED'
                          ? formatCurrency(interestOutstanding)
                          : 'Interest Free'}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">
                        Remaining Payable
                      </span>
                      <span className="text-sm font-extrabold text-primary mt-1 block text-right">
                        {formatCurrency(totalOutstanding)}
                      </span>
                    </div>
                  </div>

                  {/* Repayments History */}
                  {loan.repayments.length > 0 && (
                    <div className="mt-5 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100/50 dark:border-slate-800/35 rounded-2xl p-3">
                      <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                        Installments log
                      </span>
                      <div className="space-y-1.5 max-h-[85px] overflow-y-auto">
                        {loan.repayments.map((rep) => (
                          <div key={rep.id} className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 dark:text-slate-400">
                              {new Date(rep.date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              +{formatCurrency(rep.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Date details */}
                  <div className="mt-5 flex justify-between items-center text-xs text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                    <span>Date: {new Date(loan.date).toLocaleDateString('en-IN')}</span>
                    {loan.returnDate && (
                      <span className="font-semibold text-amber-500">
                        Deadline: {new Date(loan.returnDate).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Loan card bottom controls */}
                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-wrap gap-2 justify-between items-center">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEditModal(loan)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Edit Loan"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(loan.id)}
                      className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      title="Delete Loan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {!isSettled && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSettle(loan.id)}
                        className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs rounded-xl border border-emerald-500/20 transition-colors"
                      >
                        Settle
                      </button>
                      <button
                        onClick={() => setRepayCardId(loan.id)}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-primary/10 transition-all"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Repay</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Inline Repayment form */}
                {repayCardId === loan.id && (
                  <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-6 flex flex-col justify-center animate-fade-in">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        Log Loan Repayment Inflow/Outflow
                      </h4>
                      <button
                        onClick={() => setRepayCardId(null)}
                        className="p-1 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 rounded-lg"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <form onSubmit={handleRepay} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                            Amount (INR)
                          </label>
                          <input
                            type="number"
                            required
                            value={repayAmount}
                            onChange={(e) => setRepayAmount(e.target.value)}
                            placeholder="5000"
                            className="block w-full px-2.5 py-1.5 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-lg text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                            Repayment Date
                          </label>
                          <input
                            type="date"
                            required
                            value={repayDate}
                            onChange={(e) => setRepayDate(e.target.value)}
                            className="block w-full px-2.5 py-1.5 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-lg text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setRepayCardId(null)}
                          className="px-3 py-1.5 border border-slate-100 dark:border-slate-800 text-slate-500 font-semibold text-xs rounded-lg hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 bg-primary hover:bg-blue-600 text-white font-bold text-xs rounded-lg"
                        >
                          Confirm Installment
                        </button>
                      </div>
                    </form>
                  </div>
                )}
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
                {editingId ? 'Modify P2P Loan terms' : 'Add P2P Loan Ledger'}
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
                  Ledger Type / Action
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCategory('LENT')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      category === 'LENT'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    Lent Out (Credit)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('BORROWED')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      category === 'BORROWED'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    Borrowed (Debit)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Party Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rahul Sharma"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Contact Mobile (Optional)
                  </label>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Principal Amount
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="25000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Interest Structure
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLoanType('INTEREST_FREE')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      loanType === 'INTEREST_FREE'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    Interest Free
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoanType('INTEREST_BASED')}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                      loanType === 'INTEREST_BASED'
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    Simple Interest
                  </button>
                </div>
              </div>

              {loanType === 'INTEREST_BASED' && (
                <div className="grid grid-cols-2 gap-4 animate-fade-in">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                      Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder="2"
                      className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                      Accrual basis
                    </label>
                    <select
                      value={rateType}
                      onChange={(e) => setRateType(e.target.value as any)}
                      className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    >
                      <option value="MONTH">Per Month</option>
                      <option value="YEAR">Per Annum</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Expected Return Date (Optional)
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                />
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
