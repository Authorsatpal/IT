import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useCardStore, CreditCard } from '../../store/cardStore';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  X,
  CreditCard as CardIcon,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─────────────────────────────────────────────────────
// SESSION PIN STORE
// Stores security PINs in sessionStorage keyed by card ID.
// This bypasses the broken store.revealCVV which incorrectly
// compared enteredPin against card.cvv instead of card.securityPin.
// ─────────────────────────────────────────────────────
const SK = 'vault_card_pins';

const PinSession = {
  set(id: string, pin: string) {
    try {
      const m: Record<string, string> = JSON.parse(sessionStorage.getItem(SK) ?? '{}');
      m[id] = pin;
      sessionStorage.setItem(SK, JSON.stringify(m));
    } catch { /* sessionStorage blocked */ }
  },
  verify(id: string, pin: string): boolean {
    try {
      const m: Record<string, string> = JSON.parse(sessionStorage.getItem(SK) ?? '{}');
      return m[id] === pin;
    } catch { return false; }
  },
  remove(id: string) {
    try {
      const m: Record<string, string> = JSON.parse(sessionStorage.getItem(SK) ?? '{}');
      delete m[id];
      sessionStorage.setItem(SK, JSON.stringify(m));
    } catch { }
  },
  has(id: string): boolean {
    try {
      const m: Record<string, string> = JSON.parse(sessionStorage.getItem(SK) ?? '{}');
      return id in m;
    } catch { return false; }
  },
};

// ─────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────
const maskNumber = (n: string) => `•••• •••• •••• ${n.slice(-4)}`;
const fmtNumber = (n: string) => n.replace(/(.{4})/g, '$1 ').trim();
const fmtExpiry = (raw: string) => {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
const fmtCurrency = (v: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

const THEMES = [
  { bg: 'from-[#0f0c29] via-[#302b63] to-[#24243e]', chip: 'from-yellow-300 to-yellow-500' },
  { bg: 'from-[#0f2027] via-[#203a43] to-[#2c5364]', chip: 'from-yellow-200 to-amber-400' },
  { bg: 'from-[#0d2416] via-[#1a4731] to-[#0d2416]', chip: 'from-yellow-100 to-yellow-400' },
  { bg: 'from-[#1c0527] via-[#3b0764] to-[#1c0527]', chip: 'from-yellow-200 to-yellow-500' },
] as const;

interface FormState {
  bank: string; number: string; cardHolder: string;
  cardLimit: string; expiry: string; cvv: string; securityPin: string;
}
const EMPTY: FormState = { bank: '', number: '', cardHolder: '', cardLimit: '', expiry: '', cvv: '', securityPin: '' };

// ─────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────
export default function CardsPage() {
  const { cards, loading, fetchCards, addCard, updateCard, deleteCard } = useCardStore();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);

  const [showPinModal, setShowPinModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [targetCardId, setTargetCardId] = useState<string | null>(null);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [verifying, setVerifying] = useState(false);

  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  // Refs
  const pinInputRef = useRef<HTMLInputElement>(null);
  const hideTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  // FIX: stores the pending PIN when addCard doesn't return the new card's ID
  const pendingPinRef = useRef<string | null>(null);

  // ── Initial load ────────────────────────────────────
  useEffect(() => {
    fetchCards();
    return () => { Object.values(hideTimers.current).forEach(clearTimeout); };
  }, []);

  // ── FIX: migrate pending PIN once cards state updates ─
  // This runs every time `cards` changes. If we have a pending PIN
  // (set after addCard), find the card without a stored PIN and assign it.
  useEffect(() => {
    if (!pendingPinRef.current) return;
    if (cards.length === 0) return;
    // The newly added card is the one without a PIN in sessionStorage
    const unassigned = cards.find((c: CreditCard) => !PinSession.has(c.id));
    if (unassigned) {
      PinSession.set(unassigned.id, pendingPinRef.current);
      pendingPinRef.current = null;
      toast.success('Card saved and PIN linked successfully');
    }
  }, [cards]);

  // ── Form helpers ────────────────────────────────────
  const setField = useCallback(<K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((p) => ({ ...p, [k]: v }));
  }, []);

  const openAddModal = useCallback(() => {
    setEditingId(null);
    setForm(EMPTY);
    setShowModal(true);
  }, []);

  const openEditModal = useCallback((c: CreditCard) => {
    setEditingId(c.id);
    setForm({
      bank: c.bank, number: c.number, cardHolder: c.cardHolder || '',
      cardLimit: c.cardLimit.toString(), expiry: c.expiry, cvv: c.cvv || '', securityPin: ''
    });
    setShowModal(true);
  }, []);

  // ── Save card ───────────────────────────────────────
  const handleSave = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const { bank, number, cardHolder, cardLimit, expiry, cvv, securityPin } = form;

    if (!bank.trim() || !number || !cardHolder.trim() || !cardLimit || !expiry || !cvv || !securityPin) {
      toast.error('All fields including Security PIN are required'); return;
    }
    if (number.length !== 16) { toast.error('Card number must be exactly 16 digits'); return; }
    if (cvv.length < 3) { toast.error('CVV must be 3 or 4 digits'); return; }
    if (securityPin.length < 4) { toast.error('Security PIN must be 4–6 digits'); return; }

    // On edit: verify existing PIN if one is stored
    if (editingId && PinSession.has(editingId) && !PinSession.verify(editingId, securityPin)) {
      toast.error('Incorrect Security PIN — cannot update card'); return;
    }

    const payload = {
      bank: bank.trim(), number, cardHolder: cardHolder.trim().toUpperCase(),
      cardLimit: parseFloat(cardLimit), expiry, cvv, securityPin,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateCard(editingId, payload);
        PinSession.set(editingId, securityPin);
        toast.success('Card updated');
      } else {
        // addCard may or may not return the new card object
        const result = await addCard(payload) as (CreditCard & { id?: string }) | undefined;
        if (result?.id) {
          // Store returned — link PIN immediately
          PinSession.set(result.id, securityPin);
        } else {
          // Store did NOT return the new card's ID.
          // Park the PIN; useEffect above will link it once fetchCards() updates `cards`.
          pendingPinRef.current = securityPin;
        }
        // fetchCards() will trigger the useEffect that migrates the pending PIN
        await fetchCards();
        if (!pendingPinRef.current) {
          // Already linked by useEffect (sync stores); show success only once
        } else {
          toast.success('Card saved — linking PIN…');
        }
      }
      setShowModal(false);
    } catch {
      toast.error('Failed to save card');
    } finally {
      setSaving(false);
    }
  }, [form, editingId, addCard, updateCard, fetchCards]);

  // ── Delete ──────────────────────────────────────────
  const handleDelete = useCallback(async (id: string) => {
    if (!window.confirm('Permanently delete this card?')) return;
    try {
      await deleteCard(id);
      PinSession.remove(id);
      clearTimeout(hideTimers.current[id]);
      delete hideTimers.current[id];
      setRevealed((p) => { const n = { ...p }; delete n[id]; return n; });
      toast.success('Card deleted');
    } catch { toast.error('Failed to delete'); }
  }, [deleteCard]);

  // ── Reveal flow ─────────────────────────────────────
  const openRevealModal = useCallback((id: string) => {
    setTargetCardId(id);
    setEnteredPin('');
    setPinAttempts(0);
    setShowPinModal(true);
    setTimeout(() => pinInputRef.current?.focus(), 80);
  }, []);

  const hideCard = useCallback((id: string) => {
    clearTimeout(hideTimers.current[id]);
    delete hideTimers.current[id];
    setRevealed((p) => ({ ...p, [id]: false }));
  }, []);

  const handleVerifyPin = useCallback(async () => {
    if (!targetCardId || !enteredPin.trim()) {
      toast.error('Enter your Security PIN'); return;
    }
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 200)); // micro-delay for UX

    const ok = PinSession.verify(targetCardId, enteredPin.trim());
    setVerifying(false);

    if (!ok) {
      const next = pinAttempts + 1;
      setPinAttempts(next);
      if (next >= 3) {
        toast.error('Too many wrong attempts. Try again later.');
        setShowPinModal(false); setEnteredPin(''); setTargetCardId(null); setPinAttempts(0);
      } else {
        toast.error(`Wrong PIN — ${3 - next} attempt${3 - next !== 1 ? 's' : ''} left`);
        setEnteredPin('');
        setTimeout(() => pinInputRef.current?.focus(), 50);
      }
      return;
    }

    // Correct — reveal card
    const id = targetCardId;
    setRevealed((p) => ({ ...p, [id]: true }));
    clearTimeout(hideTimers.current[id]);
    hideTimers.current[id] = setTimeout(() => {
      setRevealed((p) => ({ ...p, [id]: false }));
      delete hideTimers.current[id];
      toast('Card hidden after 10 s for security 🔒', { duration: 3000 });
    }, 10_000);

    setShowPinModal(false); setEnteredPin(''); setTargetCardId(null); setPinAttempts(0);
    toast.success('Card revealed — auto-hides in 10 s');
  }, [targetCardId, enteredPin, pinAttempts]);

  // ─────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Credit Cards</h1>
          <p className="text-sm text-slate-500 mt-0.5">Reveal full details securely with your PIN</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Card
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="text-center py-16 text-slate-400">Loading…</p>
      ) : cards.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-12 text-center">
          <CardIcon className="w-10 h-10 mx-auto text-slate-300 mb-3" />
          <p className="font-semibold text-slate-700 dark:text-slate-200">No cards yet</p>
          <p className="text-sm text-slate-400 mt-1">Add your first card to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {cards.map((card: CreditCard, idx: number) => {
            const theme = THEMES[idx % THEMES.length];
            const isRevealed = !!revealed[card.id];

            return (
              <div key={card.id} className="space-y-2.5">

                {/* ── Card visual ── */}
                <div
                  className={`relative rounded-2xl bg-gradient-to-br ${theme.bg} overflow-hidden shadow-xl`}
                  style={{ aspectRatio: '1.586/1', padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
                  {/* Decorative circles */}
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
                  <div className="absolute -bottom-14 -left-8 w-44 h-44 rounded-full bg-white/[0.03] pointer-events-none" />

                  {/* Top: bank + wifi */}
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/50 mb-0.5">Bank</p>
                      <p className="text-xl font-extrabold text-white leading-none">{card.bank}</p>
                    </div>
                    <Wifi className="w-5 h-5 text-white/40 rotate-90 mt-0.5" />
                  </div>

                  {/* Chip */}
                  <div className={`w-10 h-7 rounded-md bg-gradient-to-br ${theme.chip} border border-white/20 relative z-10`} />

                  {/* Card number */}
                  <p className="font-mono text-base tracking-[0.18em] text-white relative z-10 select-text">
                    {isRevealed ? fmtNumber(card.number) : maskNumber(card.number)}
                  </p>

                  {/* Bottom row */}
                  <div className="flex items-end justify-between relative z-10 gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] uppercase tracking-widest text-white/50 mb-0.5">Card Holder</p>
                      <p className="text-[13px] font-bold text-white uppercase tracking-wide truncate">
                        {card.cardHolder || '—'}
                      </p>
                    </div>
                    <div className="flex gap-4 flex-shrink-0">
                      <div>
                        <p className="text-[9px] uppercase tracking-widest text-white/50 mb-0.5">Expires</p>
                        <p className="font-mono text-[13px] font-bold text-white">{card.expiry}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-widest text-white/50 mb-0.5">CVV</p>
                        <p className="font-mono text-[13px] font-bold text-white">
                          {isRevealed ? card.cvv : '•••'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Watermark */}
                  <p className="absolute bottom-4 right-5 text-white/10 text-3xl font-black italic pointer-events-none select-none">
                    VISA
                  </p>
                </div>

                {/* ── Action bar ── */}
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <button
                    onClick={() => isRevealed ? hideCard(card.id) : openRevealModal(card.id)}
                    className={`flex items-center gap-2 text-sm font-semibold transition-colors ${isRevealed ? 'text-red-500 hover:text-red-600' : 'text-blue-600 hover:text-blue-700'}`}
                  >
                    {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {isRevealed ? 'Hide' : 'Reveal Details'}
                  </button>

                  <span className="text-xs text-slate-400 font-medium">{fmtCurrency(card.cardLimit)}</span>

                  <div className="flex gap-1">
                    <button
                      onClick={() => openEditModal(card)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(card.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════
          ADD / EDIT MODAL
      ══════════════════════════════════════ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.65)' }}>
          <div
            className="w-full max-w-md rounded-2xl overflow-hidden"
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            {/* Modal header */}
            <div style={{ background: '#ffffff', padding: '20px 24px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  {editingId ? 'Edit Card' : 'Add New Card'}
                </h2>
                <p style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                  {editingId ? 'Re-enter your Security PIN to confirm changes' : 'Fill all fields — Security PIN unlocks card details'}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#475569' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form — all solid white background */}
            <form onSubmit={handleSave} style={{ background: '#ffffff', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>

              <Field label="Bank Name">
                <input
                  type="text" value={form.bank} required
                  onChange={(e) => setField('bank', e.target.value)}
                  placeholder="e.g. HDFC, ICICI, SBI"
                  style={IS}
                />
              </Field>

              <Field label="Card Holder Name">
                <input
                  type="text" value={form.cardHolder} required
                  onChange={(e) => setField('cardHolder', e.target.value)}
                  placeholder="Name as printed on card"
                  style={{ ...IS, textTransform: 'uppercase' }}
                />
              </Field>

              <Field label="Card Number (16 digits)">
                <input
                  type="text" inputMode="numeric" maxLength={16} value={form.number} required
                  onChange={(e) => setField('number', e.target.value.replace(/\D/g, ''))}
                  placeholder="1234 5678 9012 3456"
                  style={{ ...IS, fontFamily: 'monospace', letterSpacing: '0.1em' }}
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Expiry (MM/YY)">
                  <input
                    type="text" inputMode="numeric" maxLength={5} value={form.expiry} required
                    onChange={(e) => setField('expiry', fmtExpiry(e.target.value))}
                    placeholder="12/28"
                    style={{ ...IS, fontFamily: 'monospace' }}
                  />
                </Field>
                <Field label="CVV">
                  <input
                    type="password" inputMode="numeric" maxLength={4} value={form.cvv} required
                    onChange={(e) => setField('cvv', e.target.value.replace(/\D/g, ''))}
                    placeholder="•••"
                    style={{ ...IS, fontFamily: 'monospace' }}
                  />
                </Field>
              </div>

              <Field label="Credit Limit (₹)">
                <input
                  type="number" min="0" value={form.cardLimit} required
                  onChange={(e) => setField('cardLimit', e.target.value)}
                  placeholder="e.g. 150000"
                  style={IS}
                />
              </Field>

              {/* Security PIN — visually separated */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14, marginTop: 2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <ShieldCheck className="w-4 h-4" style={{ color: '#16a34a' }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Security PIN
                  </span>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>(4–6 digits, used to reveal details)</span>
                </div>
                <input
                  type="password" inputMode="numeric" maxLength={6} value={form.securityPin} required
                  onChange={(e) => setField('securityPin', e.target.value.replace(/\D/g, ''))}
                  placeholder={editingId ? 'Enter your existing PIN' : 'Choose a 4–6 digit PIN'}
                  style={{
                    ...IS,
                    fontFamily: 'monospace',
                    fontSize: 10,
                    letterSpacing: '0.4em',
                    textAlign: 'center',
                    background: '#f0fdf4',
                    border: '1.5px solid #bbf7d0',
                  }}
                />
                <p style={{ fontSize: 11, color: '#6b7280', marginTop: 6 }}>
                  ⚠ This PIN is separate from your card ATM PIN and CVV. Keep it secret.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
                <button
                  type="button" onClick={() => setShowModal(false)}
                  style={{ padding: '10px 18px', borderRadius: 10, background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#374151', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit" disabled={saving}
                  style={{ padding: '10px 20px', borderRadius: 10, background: '#2563eb', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}
                >
                  {saving ? 'Saving…' : editingId ? 'Update Card' : 'Save Card'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          SECURITY PIN MODAL
      ══════════════════════════════════════ */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.65)' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 20,
              width: '100%',
              maxWidth: 320,
              padding: '28px 24px',
              textAlign: 'center',
            }}
          >
            {/* Shield icon */}
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <ShieldCheck className="w-6 h-6" style={{ color: '#2563eb' }} />
            </div>

            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>
              Enter Security PIN
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 20px', lineHeight: 1.5 }}>
              This is the PIN you set when adding this card — not the card's ATM PIN or CVV
            </p>

            <input
              ref={pinInputRef}
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && handleVerifyPin()}
              placeholder="••••••"
              autoComplete="off"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: pinAttempts > 0 ? '2px solid #f87171' : '2px solid #93c5fd',
                background: '#f8fafc',
                textAlign: 'center',
                fontSize: 24,
                letterSpacing: '0.5em',
                fontFamily: 'monospace',
                color: '#0f172a',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            {pinAttempts > 0 && (
              <p style={{ fontSize: 12, color: '#ef4444', marginTop: 8, fontWeight: 600 }}>
                Wrong PIN — {3 - pinAttempts} attempt{3 - pinAttempts !== 1 ? 's' : ''} remaining
              </p>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button
                onClick={() => { setShowPinModal(false); setEnteredPin(''); setTargetCardId(null); setPinAttempts(0); }}
                style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#374151', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleVerifyPin}
                disabled={verifying || !enteredPin}
                style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: '#2563eb', border: 'none', color: '#ffffff', fontWeight: 600, fontSize: 14, cursor: (verifying || !enteredPin) ? 'not-allowed' : 'pointer', opacity: (verifying || !enteredPin) ? 0.6 : 1 }}
              >
                {verifying ? 'Checking…' : 'Verify & Reveal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tiny helper components ──────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </span>
      {children}
    </div>
  );
}

// ── Input base style — solid, always visible ────────
const IS: React.CSSProperties = {
  padding: '10px 12px',
  borderRadius: 10,
  border: '1.5px solid #e2e8f0',
  background: '#f8fafc',
  fontSize: 14,
  color: '#0f172a',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
};
