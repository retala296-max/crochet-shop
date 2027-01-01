import { Suspense } from "react";
import { AddItemForm } from "@/app/components/add-item-form";
import { formatPrice } from "@/lib/core/pricing";
import { listItems } from "@/lib/db/items";
import { isSupabaseConfigured } from "@/lib/db/server";

async function ItemList() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="font-semibold">Supabase is not configured yet.</p>
        <p className="mt-1">
          Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
          <code className="font-mono">.env.local</code>, then restart{" "}
          <code className="font-mono">npm run dev</code>.
        </p>
      </div>
    );
  }

  let items;
  try {
    items = await listItems();
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    const missingTable =
      message.includes("does not exist") ||
      message.includes("schema cache") ||
      message.includes("Could not find the table");

    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900"
      >
        <p className="font-semibold">
          {missingTable
            ? "Create the items table in Supabase first"
            : "Could not load items from Supabase"}
        </p>
        <p className="mt-1">
          {missingTable
            ? "Copy and run supabase/schema.sql in your Supabase SQL Editor, then refresh this page."
            : "Check your Supabase URL, anon key, and network connection, then refresh this page."}
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-amber-300 bg-white/70 p-8 text-center">
        <p className="text-base font-medium text-amber-950">No items yet</p>
        <p className="mt-1 text-sm text-amber-900/70">
          Add your first handmade crochet item using the form above.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-sm"
        >
          {item.image_url ? (
            <div className="aspect-[4/3] w-full overflow-hidden bg-amber-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-amber-50 text-sm font-medium text-amber-800/70">
              Handmade Crochet
            </div>
          )}
          <div className="space-y-2 p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold text-amber-950">
                {item.name}
              </h3>
              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-semibold text-amber-900">
                {formatPrice(item.price_cents)}
              </span>
            </div>
            {item.description && (
              <p className="text-sm leading-relaxed text-amber-900/75">
                {item.description}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wide text-amber-700">
          Handmade Catalog
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-amber-950 sm:text-4xl">
          Crochet Shop
        </h1>
        <p className="mt-3 text-base leading-relaxed text-amber-900/80">
          Add your handmade crochet dolls and cozy items below. Everything you
          save is stored in Supabase and stays after refreshing the page.
        </p>
      </section>

      <AddItemForm />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-amber-950">Saved Items</h2>
        <Suspense
          fallback={
            <div className="rounded-2xl border border-amber-200/80 bg-white p-6 text-sm text-amber-900/70">
              Loading saved items...
            </div>
          }
        >
          <ItemList />
        </Suspense>
      </section>
    </div>
  );
}
