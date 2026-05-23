import React, { useState } from 'react';
import { Calculator, Percent, Sparkles, RefreshCw } from 'lucide-react';

export default function CalculatorsPage() {
  const [activeTab, setActiveTab] = useState<'standard' | 'reverse'>('standard');

  // Standard EMI calculator state
  const [stdPrincipal, setStdPrincipal] = useState(1000000);
  const [stdRate, setStdRate] = useState(8.5);
  const [stdTenure, setStdTenure] = useState(120); // in months

  // Reverse Rate Finder state
  const [revPrincipal, setRevPrincipal] = useState(500000);
  const [revTenure, setRevTenure] = useState(36); // in months
  const [revEmi, setRevEmi] = useState(16000);

  // --- Calculations for Standard EMI ---
  const calculateStandardEMI = () => {
    const P = stdPrincipal;
    const r = stdRate / 12 / 100;
    const n = stdTenure;

    if (r === 0) {
      const emiVal = P / n;
      const totalVal = P;
      return { emi: emiVal, totalPayable: totalVal, totalInterest: 0 };
    }

    const emiVal = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalVal = emiVal * n;
    const interestVal = totalVal - P;

    return {
      emi: isNaN(emiVal) ? 0 : emiVal,
      totalPayable: isNaN(totalVal) ? 0 : totalVal,
      totalInterest: isNaN(interestVal) ? 0 : interestVal,
    };
  };

  // --- Calculations for Reverse EMI Interest Rate Finder ---
  // Using Newton-Raphson approximation to find rate
  const findReverseRate = () => {
    const P = revPrincipal;
    const N = revTenure;
    const E = revEmi;

    if (E <= P / N) {
      return 0; // EMI is less than principal/tenure; impossible with positive interest
    }

    let r = 0.05; // Initial guess (monthly rate)
    const tolerance = 0.00001;
    const maxIterations = 100;

    for (let i = 0; i < maxIterations; i++) {
      const temp = Math.pow(1 + r, N);
      const f = P * r * temp - E * (temp - 1);
      const f_prime = P * temp + P * N * r * Math.pow(1 + r, N - 1) - E * N * Math.pow(1 + r, N - 1);

      if (f_prime === 0) break;

      const next_r = r - f / f_prime;
      if (Math.abs(next_r - r) < tolerance) {
        r = next_r;
        break;
      }
      r = next_r;
    }

    const annualRate = r * 12 * 100;
    return isNaN(annualRate) || annualRate < 0 ? 0 : annualRate;
  };

  const stdResults = calculateStandardEMI();
  const revRate = findReverseRate();

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Financial Engineering Tools
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">
          Execute standard loan models and run interest rate finder equations.
        </p>
      </div>

      {/* Tabs Control */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 p-1.5 rounded-2xl flex w-fit gap-1 shadow-sm">
        <button
          onClick={() => setActiveTab('standard')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${
            activeTab === 'standard'
              ? 'bg-primary text-white shadow-md shadow-primary/10'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          Standard EMI Calculator
        </button>
        <button
          onClick={() => setActiveTab('reverse')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${
            activeTab === 'reverse'
              ? 'bg-primary text-white shadow-md shadow-primary/10'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          Reverse Rate Finder
        </button>
      </div>

      {/* Tab Contents: Standard EMI */}
      {activeTab === 'standard' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Controls Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <span>Standard EMI Parameters</span>
            </h3>

            {/* Principal slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Principal Amount</span>
                <span className="font-bold text-primary">{formatCurrency(stdPrincipal)}</span>
              </div>
              <input
                type="range"
                min={10000}
                max={50000000}
                step={10000}
                value={stdPrincipal}
                onChange={(e) => setStdPrincipal(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Rate slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Annual Interest Rate</span>
                <span className="font-bold text-primary">{stdRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={0.1}
                value={stdRate}
                onChange={(e) => setStdRate(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Tenure slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Tenure Schedule</span>
                <span className="font-bold text-primary">{stdTenure} months ({Math.round(stdTenure / 12 * 10) / 10} yrs)</span>
              </div>
              <input
                type="range"
                min={6}
                max={360}
                step={6}
                value={stdTenure}
                onChange={(e) => setStdTenure(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="bg-gradient-to-br from-primary via-blue-600 to-indigo-700 text-white rounded-3xl p-6 shadow-xl space-y-6">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <span>Calculated Schedule</span>
            </h3>

            <div className="py-4 border-b border-white/10 text-center">
              <span className="block text-[10px] uppercase tracking-wider text-white/70">
                Monthly EMI Installment
              </span>
              <span className="text-3xl font-extrabold block mt-1">
                {formatCurrency(stdResults.emi)}
              </span>
            </div>

            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between items-center">
                <span className="text-white/70 text-xs">Total Principal</span>
                <span className="font-bold">{formatCurrency(stdPrincipal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70 text-xs">Total Interest</span>
                <span className="font-bold">{formatCurrency(stdResults.totalInterest)}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-white/10 font-bold">
                <span className="text-white/90 text-xs">Total Payable</span>
                <span className="text-base">{formatCurrency(stdResults.totalPayable)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents: Reverse EMI Rate Finder */}
      {activeTab === 'reverse' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Controls Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-primary animate-spin-slow" />
              <span>Reverse Interest Parameters</span>
            </h3>

            {/* Principal input */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Principal Amount</span>
                <span className="font-bold text-primary">{formatCurrency(revPrincipal)}</span>
              </div>
              <input
                type="range"
                min={10000}
                max={10000000}
                step={10000}
                value={revPrincipal}
                onChange={(e) => setRevPrincipal(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Target EMI input */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Target Monthly EMI</span>
                <span className="font-bold text-primary">{formatCurrency(revEmi)}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={500000}
                step={1000}
                value={revEmi}
                onChange={(e) => setRevEmi(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Tenure slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Tenure (Months)</span>
                <span className="font-bold text-primary">{revTenure} months</span>
              </div>
              <input
                type="range"
                min={6}
                max={120}
                step={6}
                value={revTenure}
                onChange={(e) => setRevTenure(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl space-y-6">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Percent className="h-5 w-5 text-primary" />
              <span>Interest Rate Finder</span>
            </h3>

            <div className="py-6 border-b border-white/10 text-center">
              <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                Identified Interest Rate
              </span>
              <span className="text-4xl font-extrabold text-primary block mt-1.5 font-mono">
                {revRate > 0 ? `${revRate.toFixed(2)}%` : 'No Rate Matches'}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">
                {revRate > 0 ? 'Annual simple-compounding approximation' : 'EMI value must exceed Principal/Tenure'}
              </span>
            </div>

            <div className="space-y-4 text-xs font-medium text-slate-400">
              <div className="flex justify-between">
                <span>Principal Sum</span>
                <span className="text-white font-bold">{formatCurrency(revPrincipal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Target EMI</span>
                <span className="text-white font-bold">{formatCurrency(revEmi)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tenure Duration</span>
                <span className="text-white font-bold">{revTenure} Months</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
