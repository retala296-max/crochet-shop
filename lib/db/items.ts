import type { Item, ItemInput } from "@/lib/core/types";
import { createClient } from "@/lib/db/server";

const ITEM_COLUMNS =
  "id, name, description, price_cents, image_url, is_active, created_at";

export async function listItems(): Promise<Item[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Item[];
}

export async function createItem(input: ItemInput): Promise<Item> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("items")
    .insert({
      name: input.name,
      description: input.description,
      price_cents: input.price_cents,
      image_url: input.image_url,
    })
    .select(ITEM_COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}
