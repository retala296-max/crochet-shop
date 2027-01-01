import { describe, expect, it } from "vitest";
import { calculateUnitPriceCents, formatPrice } from "@/lib/core/pricing";

describe("calculateUnitPriceCents", () => {
  it("returns the base price when no option deltas are provided", () => {
    expect(calculateUnitPriceCents(1500)).toBe(1500);
    expect(calculateUnitPriceCents(1500, [])).toBe(1500);
  });

  it("adds base price and all option deltas in cents", () => {
    expect(calculateUnitPriceCents(1500, [200, 150])).toBe(1850);
    expect(calculateUnitPriceCents(2000, [0, 300])).toBe(2300);
  });

  it("supports negative option deltas", () => {
    expect(calculateUnitPriceCents(1500, [-200, 50])).toBe(1350);
  });
});

describe("formatPrice", () => {
  it("formats integer cents as dollars with two decimal places", () => {
    expect(formatPrice(0)).toBe("$0.00");
    expect(formatPrice(99)).toBe("$0.99");
    expect(formatPrice(1500)).toBe("$15.00");
    expect(formatPrice(1850)).toBe("$18.50");
  });

  it("formats negative cent amounts with a leading minus sign", () => {
    expect(formatPrice(-200)).toBe("-$2.00");
  });
});
