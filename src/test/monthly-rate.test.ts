// Audit M12: one monthly-rate convention, (1 + r)^(1/12) − 1, across the projection and Monte Carlo code.
// The old r/12 convention compounded 12% to 12.68% effective, so these assertions fail against it.
import { describe, expect, it } from 'vitest';
import { annualToMonthlyRate } from '@/lib/monthlyRate';
import { runGoalMonteCarlo } from '@/lib/monteCarloAdvanced';

describe('annualToMonthlyRate (audit M12)', () => {
  it('twelve monthly steps compound back to exactly the annual rate', () => {
    for (const annual of [0.02, 0.07, 0.10, 0.12, 0.18, -0.05]) {
      const m = annualToMonthlyRate(annual);
      expect((1 + m) ** 12).toBeCloseTo(1 + annual, 12);
    }
  });

  it('12% a year is 0.949% a month, not the nominal 1%', () => {
    expect(annualToMonthlyRate(0.12)).toBeCloseTo(0.0094888, 6);
    expect(annualToMonthlyRate(0.12)).toBeLessThan(0.01);
  });

  it('a zero rate is a zero monthly rate', () => {
    expect(annualToMonthlyRate(0)).toBe(0);
  });

  it('floors at a −100% monthly rate for an annual loss of 100% or worse instead of returning NaN', () => {
    expect(annualToMonthlyRate(-1)).toBe(-1);
    expect(annualToMonthlyRate(-1.5)).toBe(-1);
  });
});

describe('runGoalMonteCarlo uses the exact monthly rate (audit M12)', () => {
  it('with zero volatility, the end value is the exact 10-year compounding of a lump sum at 10%', () => {
    // Old r/12 convention: 100000 × 1.00833^120 ≈ ₹2,70,704. Exact: 100000 × 1.1^10 = ₹2,59,374.
    const res = runGoalMonteCarlo(
      { currentAllocated: 100_000, monthlySIP: 0, yearsToTarget: 10, targetAmount: 1e12, expectedReturn: 0.10, volatility: 0 },
      50,
    );
    expect(res.p50).toBeCloseTo(100_000 * 1.1 ** 10, 0);
  });
});
