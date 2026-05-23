import React, { useEffect, useState } from 'react';
import { useCardStore, CreditCard } from '../../store/cardStore';
import { Plus, Edit2, Trash2, Eye, EyeOff, ShieldCheck, X, CreditCard as CardIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CardsPage() {
  const { cards, loading, fetchCards, addCard, updateCard, deleteCard, revealCVV } = useCardStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [bank, setBank] = useState('');
  const [number, setNumber] = useState('');
  const [cardLimit, setCardLimit] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // CVV Reveal State
  const [activeRevealCard, setActiveRevealCard] = useState<string | null>(null);
  const [enteredCVV, setEnteredCVV] = useState('');
  const [isCVVVerified, setIsCVVVerified] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchCards();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setBank('');
    setNumber('');
    setCardLimit('');
    setExpiry('');
    setCvv('');
    setShowModal(true);
  };

  const openEditModal = (c: CreditCard) => {
    setEditingId(c.id);
    setBank(c.bank);
    setNumber(c.number);
    setCardLimit(c.cardLimit.toString());
    setExpiry(c.expiry);
    setCvv('');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bank || !number || !cardLimit || !expiry) {
      toast.error('All standard card details are required');
      return;
    }

    const payload = {
      bank,
      number,
      cardLimit: parseFloat(cardLimit),
      expiry,
      cvv: cvv || undefined,
    };

    try {
      if (editingId) {
        await updateCard(editingId, payload);
        toast.success('Card details updated');
      } else {
        await addCard(payload);
        toast.success('Credit card added successfully');
      }
      setShowModal(false);
    } catch (err) {
      toast.error('Failed to save credit card');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this card from your dashboard?')) {
      try {
        await deleteCard(id);
        toast.success('Credit card deleted');
      } catch (err) {
        toast.error('Failed to remove credit card');
      }
    }
  };

  const handleRevealCVVSubmit = async (cardId: string) => {
    if (!enteredCVV) return;
    const isValid = await revealCVV(cardId, enteredCVV);
    if (isValid) {
      setIsCVVVerified((prev) => ({ ...prev, [cardId]: true }));
      toast.success('CVV code verified!');
      // Reset reveal state in 8 seconds
      setTimeout(() => {
        setIsCVVVerified((prev) => ({ ...prev, [cardId]: false }));
      }, 8000);
    } else {
      toast.error('Invalid CVV code matching.');
    }
    setActiveRevealCard(null);
    setEnteredCVV('');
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
            Credit Cards
          </h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
            Store and review bank cards, spending limits, and security tags.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-primary/15 transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Credit Card</span>
        </button>
      </div>

      {/* Grid containing visually styled Credit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-slate-400 text-sm py-4">Loading credit card list...</p>
        ) : cards.length === 0 ? (
          <div className="md:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-10 text-center text-slate-400">
            No active credit cards tracked. Click 'New Credit Card' to add.
          </div>
        ) : (
          cards.map((card, i) => {
            const colors = [
              'from-slate-900 via-slate-850 to-slate-950 text-white',
              'from-blue-900 via-indigo-950 to-slate-900 text-white',
              'from-emerald-900 via-teal-950 to-slate-900 text-white',
            ];
            const cardBg = colors[i % colors.length];
            const isVerified = isCVVVerified[card.id];

            return (
              <div key={card.id} className="space-y-4">
                {/* Visual Credit Card Component */}
                <div className={`p-6 rounded-3xl shadow-lg bg-gradient-to-br ${cardBg} aspect-[1.586/1] flex flex-col justify-between relative overflow-hidden`}>
                  {/* Subtle glassmorphism overlays */}
                  <span className="absolute -top-10 -right-10 h-32 w-32 bg-white/5 rounded-full blur-2xl" />
                  <span className="absolute -bottom-10 -left-10 h-32 w-32 bg-white/5 rounded-full blur-2xl" />

                  {/* Card Header */}
                  <div className="flex justify-between items-start">
                    <span className="font-extrabold tracking-widest text-lg uppercase opacity-90">
                      {card.bank}
                    </span>
                    <CardIcon className="h-8 w-8 opacity-75" />
                  </div>

                  {/* Card Number */}
                  <div className="my-4">
                    <span className="block font-mono text-lg tracking-[0.25em] text-center opacity-90 select-none">
                      •••• •••• •••• {card.number}
                    </span>
                  </div>

                  {/* Card Bottom Details */}
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider opacity-60">
                        Credit Limit
                      </span>
                      <span className="text-sm font-extrabold tracking-wide">
                        {formatCurrency(card.cardLimit)}
                      </span>
                    </div>

                    <div className="flex gap-4">
                      <div>
                        <span className="block text-[8px] uppercase tracking-wider opacity-60 text-right">
                          Expires
                        </span>
                        <span className="text-xs font-bold tracking-wider block text-right font-mono">
                          {card.expiry}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[8px] uppercase tracking-wider opacity-60 text-right">
                          CVV
                        </span>
                        <span className="text-xs font-bold tracking-wider block text-right font-mono">
                          {isVerified ? 'Verified' : '🔒 Secured'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Actions panel */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl p-4 flex justify-between items-center shadow-sm">
                  {/* CVV Reveal control */}
                  <div className="flex-1">
                    {activeRevealCard === card.id ? (
                      <div className="flex gap-1.5 items-center">
                        <input
                          type="password"
                          maxLength={4}
                          placeholder="CVV"
                          value={enteredCVV}
                          onChange={(e) => setEnteredCVV(e.target.value)}
                          className="w-16 px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-lg text-center font-bold text-xs"
                        />
                        <button
                          onClick={() => handleRevealCVVSubmit(card.id)}
                          className="px-2.5 py-1 bg-primary hover:bg-blue-600 text-white text-xs font-bold rounded-lg"
                        >
                          Verify
                        </button>
                        <button
                          onClick={() => setActiveRevealCard(null)}
                          className="p-1 hover:bg-slate-50 text-slate-400 rounded-lg"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setActiveRevealCard(card.id)}
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
                      >
                        {isVerified ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span>{isVerified ? 'Hide CVV' : 'Reveal CVV'}</span>
                      </button>
                    )}
                  </div>

                  {/* Edit/Delete controls */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(card)}
                      className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(card.id)}
                      className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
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
                {editingId ? 'Modify Card Details' : 'Add Credit Card'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    placeholder="HDFC, ICICI, etc."
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Credit Limit
                  </label>
                  <input
                    type="number"
                    required
                    value={cardLimit}
                    onChange={(e) => setCardLimit(e.target.value)}
                    placeholder="150000"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Card Number (Masked - only last 4 digits saved)
                </label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="e.g. 4321 or Full Number"
                  className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono tracking-widest"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Expiry Date (MM/YY)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="12/28"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    CVV Code (Hashed securely)
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="•••"
                    className="block w-full px-3 py-2 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono"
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
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
