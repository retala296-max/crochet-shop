export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface Item {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ItemInput {
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
}
