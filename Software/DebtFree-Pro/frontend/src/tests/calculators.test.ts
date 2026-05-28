import { describe, it, expect } from 'vitest';

// Simple implementation to match reverse rate math helper for validation
const calculateStandardEMI = (P: number, annualRate: number, months: number) => {
  const r = annualRate / 12 / 100;
  if (r === 0) return P / months;
  return (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
};

describe('Standard Loan EMI Equation Verification', () => {
  it('should correctly solve for standard interest values', () => {
    const principal = 100000;
    const rate = 12; // 12% p.a.
    const tenure = 12; // 12 months

    const emi = calculateStandardEMI(principal, rate, tenure);
    expect(Math.round(emi)).toBe(8885); // standard mathematical EMI for 1L @ 12% for 1 yr
  });

  it('should handle zero interest rate gracefully', () => {
    const emi = calculateStandardEMI(120000, 0, 12);
    expect(emi).toBe(10000);
  });
});
