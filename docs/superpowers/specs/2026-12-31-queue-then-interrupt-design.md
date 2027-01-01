# Queue-then-interrupt (Enter twice) — design

Date: 2026-12-31
Status: approved by jcain (chat, 2026-12-31)

## Intent

While the agent is busy, typing a prompt and pressing Enter queues it (existing
behavior, per Settings › Follow-up behavior, default Queue). Pressing Enter a
**second** time — composer now empty — should **interrupt the agent and deliver
that queued prompt immediately**, instead of waiting for the running work to
finish. A hint in the queue strip makes the gesture discoverable.

## Goals

- Empty plain Enter while the session is busy and a prompt is queued:
  1. flip the most recently queued prompt to `Steer` delivery,
  2. fire the existing interrupt-with-resume (`POST /interrupt?resume=true`),
  so the server stops the running work and delivers the steer right after.
- Queue-strip hint while busy + queued: something like "⏎ again to interrupt &
  send" (exact copy per Rune conventions).

## Non-goals

- No new keybinding; plain Enter on an empty composer simply stops being a
  no-op. Held-Enter remains suppressed by `tx.key_repeat()`.
- No change to Follow-up behavior settings, ⌘⏎ (Alternate), Alt+Enter
  (QueueFirst), or Esc/Ctrl+G stop semantics.
- No terminal-TUI parity in this change (separate follow-up if wanted).
- Empty ⌘⏎ keeps its current "steer first queued" behavior unchanged.

## Mechanism (existing pieces reused)

- `apps/desktop/src/session/inbox/send.rs`: empty-text early return becomes the
  escalation trigger (plain `SubmitMode::Default`, busy, ≥1 queued item).
- `features/inbox` steer operation (`Write::Deliver { delivery: Steer }`,
  `PATCH /api/session/{session}/inbox/{item}`) applied to the most recently
  added queued item (target by id; single-item case = queue head).
- `apps/desktop/src/session/inbox/stop.rs` `send_interrupt` →
  `Write::Interrupt` → `server.stop()` (`interrupt?resume=true`). Server
  semantics: resume finds the steer at the control boundary, rings the
  doorbell, and the successor execution delivers it once the interrupt
  settles. Queued (non-steer) items stay parked — hence the flip-first order.
- Per `packages/desktop/AGENTS.md`, the escalation is an explicit state
  machine transition (send/queue/steer is a named machine behavior there),
  not encoded bools.

## Hint

Queue strip (features/inbox queue view) shows the hint when the session is
busy and at least one prompt is queued. Copy kept short; styled per existing
strip conventions.

## Verification

This workspace bans automated tests (AGENTS.md: "No tests"). Verify by:

1. `cargo check` / `scripts/dev-fast.sh` build of the touched crates.
2. `scripts/clippy.sh` clean on touched code; `scripts/guardrails.sh` before
   any PR.
3. Live run of the app: busy session → queue a prompt → second Enter →
   agent stops and answers the queued prompt; hint visible; Esc stop, ⌘⏎,
   and idle-session Enter unchanged.

## Decisions (my calls, correctable)

- Target = most recently queued prompt ("the new prompt" just added).
- Hint included (user explicitly asked for it).
- Desktop app only.