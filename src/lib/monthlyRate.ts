/**
 * Monthly equivalent of an annual rate, by compounding: (1 + r)^(1/12) − 1.
 *
 * This is the one convention for every projection and simulation in the app, so twelve monthly
 * steps at the returned rate compound back to exactly the annual rate. The naive `r / 12` does not:
 * 12% a year becomes 12.68% effective (1.01^12), and a 10-year horizon compounds to ×3.30 instead of
 * ×3.106. Matches the XIRR-based projections (`projectXIRR`, `simulateCrash`, `replayCrisis`).
 *
 * An annual rate at or below −100% floors at a monthly rate of −100% rather than returning NaN.
 */
export function annualToMonthlyRate(annual: number): number {
  return Math.pow(Math.max(0, 1 + annual), 1 / 12) - 1;
}
