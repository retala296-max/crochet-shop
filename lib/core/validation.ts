import type { ItemInput, Result } from "@/lib/core/types";

const PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const MAX_ITEM_NAME_LENGTH = 120;
const MAX_ITEM_DESCRIPTION_LENGTH = 2000;

/**
 * Converts a dollar string like "15" or "18.50" into integer cents (1500, 1850)
 * without floating-point rounding bugs.
 */
export function parsePriceDollarsToCents(raw: string): Result<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Price is required." };
  }
  if (!PRICE_PATTERN.test(trimmed)) {
    return {
      ok: false,
      error: "Enter a valid non-negative price (for example, 18 or 18.50).",
    };
  }

  const [whole, fraction = ""] = trimmed.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents) || cents < 0) {
    return { ok: false, error: "Price is out of range." };
  }

  return { ok: true, data: cents };
}

/**
 * Validates raw item fields before saving to the database.
 */
export function validateItemInput(raw: {
  name?: unknown;
  description?: unknown;
  price_cents?: unknown;
  image_url?: unknown;
}): Result<ItemInput> {
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name) {
    return { ok: false, error: "Item name is required." };
  }
  if (name.length > MAX_ITEM_NAME_LENGTH) {
    return {
      ok: false,
      error: `Item name must be ${MAX_ITEM_NAME_LENGTH} characters or fewer.`,
    };
  }

  const description =
    typeof raw.description === "string" ? raw.description.trim() : "";
  if (description.length > MAX_ITEM_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Description must be ${MAX_ITEM_DESCRIPTION_LENGTH} characters or fewer.`,
    };
  }

  if (
    typeof raw.price_cents !== "number" ||
    !Number.isInteger(raw.price_cents) ||
    !Number.isSafeInteger(raw.price_cents) ||
    raw.price_cents < 0
  ) {
    return {
      ok: false,
      error: "Price must be a non-negative whole number of cents.",
    };
  }

  const rawImageUrl =
    typeof raw.image_url === "string" ? raw.image_url.trim() : "";
  let imageUrl: string | null = null;
  if (rawImageUrl) {
    try {
      const parsed = new URL(rawImageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return {
          ok: false,
          error: "Image URL must start with http:// or https://.",
        };
      }
      imageUrl = parsed.toString();
    } catch {
      return { ok: false, error: "Please enter a valid image URL." };
    }
  }

  return {
    ok: true,
    data: {
      name,
      description,
      price_cents: raw.price_cents,
      image_url: imageUrl,
    },
  };
}
