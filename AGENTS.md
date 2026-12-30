<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# Crochet Shop — Agent Guide

Local handmade crochet online shop (Next.js App Router, Supabase, Vitest).
Source of truth: `PRODUCT.md`, `SPEC.md`, and `TASKS.md`.

## Commands
- `npm run dev` — start local dev server
- `npm test` — run Vitest unit tests (added in Slice 0)
- `npm run lint` — run ESLint checks
- `npm run build` — verify production build before deploying

## Folder Boundaries
- `app/` — Next.js App Router pages, layouts, and server actions.
- `lib/core/` — pure TypeScript logic & types (pricing, cart, validation, `*.test.ts`). NO Supabase, React, or Next.js imports.
- `lib/db/` — Supabase clients and database queries only.

## Never List
- Never commit `.env.local` or any secret keys.
- Never add packages without asking the user first.
- Never edit a test just to make it pass — fix the code instead.
- Never import Supabase, React, or Next.js inside `lib/core/`.
- Never trust browser-sent prices when saving orders; recalculate on the server.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code.

## Working Style
- Work one small checkbox task at a time from `TASKS.md`.
- Store prices as integer cents (`price_cents`, `price_delta_cents`).
- Ask before changing database schema or adding features outside `SPEC.md`.
