/**
 * Adds a base item price and any selected option price deltas (all in integer cents).
 */
export function calculateUnitPriceCents(
  basePriceCents: number,
  optionDeltasCents: number[] = []
): number {
  const deltasTotal = optionDeltasCents.reduce((sum, delta) => sum + delta, 0);
  return basePriceCents + deltasTotal;
}

/**
 * Formats integer cents as a USD price string (e.g., 1500 -> "$15.00").
 */
export function formatPrice(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const dollars = (Math.abs(cents) / 100).toFixed(2);
  return `${sign}$${dollars}`;
}
