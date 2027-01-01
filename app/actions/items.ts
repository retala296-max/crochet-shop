"use server";

import { revalidatePath } from "next/cache";
import {
  parsePriceDollarsToCents,
  validateItemInput,
} from "@/lib/core/validation";
import { createItem } from "@/lib/db/items";
import { isSupabaseConfigured } from "@/lib/db/server";

export interface CreateItemActionState {
  status: "idle" | "success" | "error";
  message: string;
  savedId?: string;
}

function getFriendlyDbError(err: unknown): string {
  const message = err instanceof Error ? err.message : "";
  if (
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("Could not find the table")
  ) {
    return "The items table is not set up in Supabase yet. Run supabase/schema.sql in your Supabase SQL Editor and try again.";
  }
  if (message.includes("row-level security")) {
    return "Supabase blocked this insert due to RLS policies. Make sure you ran supabase/schema.sql in your Supabase SQL Editor.";
  }
  return "Could not save the item. Check your Supabase connection and try again.";
}

export async function createItemAction(
  _prevState: CreateItemActionState,
  formData: FormData
): Promise<CreateItemActionState> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Supabase keys are missing in .env.local. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then restart npm run dev.",
    };
  }

  const rawName = String(formData.get("name") ?? "");
  const rawDescription = String(formData.get("description") ?? "");
  const rawPrice = String(formData.get("price") ?? "");
  const rawImageUrl = String(formData.get("image_url") ?? "");

  const parsedPrice = parsePriceDollarsToCents(rawPrice);
  if (!parsedPrice.ok) {
    return { status: "error", message: parsedPrice.error };
  }

  const validated = validateItemInput({
    name: rawName,
    description: rawDescription,
    price_cents: parsedPrice.data,
    image_url: rawImageUrl,
  });

  if (!validated.ok) {
    return { status: "error", message: validated.error };
  }

  try {
    const created = await createItem(validated.data);
    revalidatePath("/");
    return {
      status: "success",
      message: `Saved "${created.name}".`,
      savedId: created.id,
    };
  } catch (err) {
    return { status: "error", message: getFriendlyDbError(err) };
  }
}
