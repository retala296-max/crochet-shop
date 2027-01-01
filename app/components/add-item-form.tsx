"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createItemAction,
  type CreateItemActionState,
} from "@/app/actions/items";

const INITIAL_STATE: CreateItemActionState = {
  status: "idle",
  message: "",
};

export function AddItemForm() {
  const [state, formAction, isPending] = useActionState(
    createItemAction,
    INITIAL_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success" && state.savedId) {
      formRef.current?.reset();
    }
  }, [state.status, state.savedId]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-4 rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-amber-950">Add a Crochet Item</h2>
        <p className="mt-1 text-sm text-amber-900/70">
          Temporary form for Slice 1. This moves to the protected{" "}
          <span className="font-mono text-xs">/admin</span> dashboard in Slice 2.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="item-name"
            className="block text-sm font-medium text-amber-950"
          >
            Item name <span className="text-rose-600">*</span>
          </label>
          <input
            id="item-name"
            name="name"
            type="text"
            required
            maxLength={120}
            placeholder="Pastel Bunny Doll"
            className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-amber-950 placeholder:text-amber-900/40 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="item-price"
            className="block text-sm font-medium text-amber-950"
          >
            Price (EGP) <span className="text-rose-600">*</span>
          </label>
          <input
            id="item-price"
            name="price"
            type="text"
            inputMode="decimal"
            required
            placeholder="18.50"
            className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-amber-950 placeholder:text-amber-900/40 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="item-description"
          className="block text-sm font-medium text-amber-950"
        >
          Description
        </label>
        <textarea
          id="item-description"
          name="description"
          rows={3}
          maxLength={2000}
          placeholder="Hand-crocheted with soft cotton yarn."
          className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-amber-950 placeholder:text-amber-900/40 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="item-image-url"
          className="block text-sm font-medium text-amber-950"
        >
          Image URL <span className="text-amber-900/50">(optional)</span>
        </label>
        <input
          id="item-image-url"
          name="image_url"
          type="url"
          placeholder="https://example.com/bunny.jpg"
          className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-amber-950 placeholder:text-amber-900/40 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
        >
          {state.message}
        </p>
      )}

      {state.status === "success" && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving..." : "Add Item"}
      </button>
    </form>
  );
}
