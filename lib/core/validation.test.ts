import { describe, expect, it } from "vitest";
import {
  parsePriceDollarsToCents,
  validateItemInput,
} from "@/lib/core/validation";

describe("parsePriceDollarsToCents", () => {
  it("parses whole dollar and cent strings without floating-point bugs", () => {
    expect(parsePriceDollarsToCents("0")).toEqual({ ok: true, data: 0 });
    expect(parsePriceDollarsToCents("15")).toEqual({ ok: true, data: 1500 });
    expect(parsePriceDollarsToCents("18.5")).toEqual({ ok: true, data: 1850 });
    expect(parsePriceDollarsToCents("19.99")).toEqual({ ok: true, data: 1999 });
    expect(parsePriceDollarsToCents(" 24.05 ")).toEqual({ ok: true, data: 2405 });
  });

  it("rejects empty, negative, or malformed prices", () => {
    expect(parsePriceDollarsToCents("").ok).toBe(false);
    expect(parsePriceDollarsToCents("   ").ok).toBe(false);
    expect(parsePriceDollarsToCents("-5").ok).toBe(false);
    expect(parsePriceDollarsToCents("12.345").ok).toBe(false);
    expect(parsePriceDollarsToCents("abc").ok).toBe(false);
  });
});

describe("validateItemInput", () => {
  it("accepts a valid item and trims whitespace", () => {
    expect(
      validateItemInput({
        name: "  Bunny Doll  ",
        description: "  Soft cotton yarn  ",
        price_cents: 2500,
        image_url: "https://example.com/bunny.jpg",
      })
    ).toEqual({
      ok: true,
      data: {
        name: "Bunny Doll",
        description: "Soft cotton yarn",
        price_cents: 2500,
        image_url: "https://example.com/bunny.jpg",
      },
    });
  });

  it("normalizes blank image URL and missing description", () => {
    expect(
      validateItemInput({
        name: "Mini Frog",
        price_cents: 0,
        image_url: "   ",
      })
    ).toEqual({
      ok: true,
      data: {
        name: "Mini Frog",
        description: "",
        price_cents: 0,
        image_url: null,
      },
    });
  });

  it("rejects blank names", () => {
    const result = validateItemInput({ name: "   ", price_cents: 1500 });
    expect(result.ok).toBe(false);
  });

  it("rejects negative or non-integer price_cents", () => {
    expect(validateItemInput({ name: "Bear", price_cents: -1 }).ok).toBe(false);
    expect(validateItemInput({ name: "Bear", price_cents: 12.5 }).ok).toBe(
      false
    );
    expect(validateItemInput({ name: "Bear", price_cents: Number.NaN }).ok).toBe(
      false
    );
  });

  it("rejects invalid or non-http image URLs", () => {
    expect(
      validateItemInput({
        name: "Bear",
        price_cents: 1500,
        image_url: "not-a-url",
      }).ok
    ).toBe(false);
    expect(
      validateItemInput({
        name: "Bear",
        price_cents: 1500,
        image_url: "javascript:alert(1)",
      }).ok
    ).toBe(false);
  });
});
