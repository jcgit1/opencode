# Queue-then-Interrupt (Enter twice) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In the Rune desktop app, a second plain Enter on the emptied composer while the session is busy interrupts the running work and delivers the newest queued prompt immediately.

**Architecture:** Compose the two existing explicit machines — flip the newest queued inbox item to `Steer` via the queue machine's `Operation::Steer`, then fire the existing stop path (`stop_tx` → `Write::Interrupt` → `POST /interrupt?resume=true`). The server's resume finds the steer at the control boundary and delivers it into the successor run. A new `newest_steerable` selector mirrors `first_steerable` from the other end of the queue. Writes go through one serial write-lane per session, so flip-then-interrupt ordering holds.

**Tech Stack:** Rust (desktop workspace at `packages/desktop`), rune UI framework, existing `lm9-opencode-feature-inbox` queue machinery.

**Spec:** `docs/superpowers/specs/2026-12-31-queue-then-interrupt-design.md`

## Global Constraints

- **No automated tests** — `packages/desktop/AGENTS.md` bans them ("Application code is truth"). Verify every task by building and running the app. Do not add `#[test]`, `#[cfg(test]`, or test files.
- **Hard ≤800-line cap (no exceptions)** on every tracked `.rs` file in `apps/desktop/`, `features/`, hand-written `crates/` (arch-check rule 8). Current headroom: `send.rs` 787 (+13), `queue/split.rs` 787 (+13). Keep additions there minimal; logic lives in `queue/mod.rs` (635) and `features/inbox/src/queue/mod.rs` (634).
- **Explicit state machines only** for send/queue/steer behavior — no new bool-encoded state. This change composes existing machines (queue `Operation::Steer`, `StopMachine`) and adds a pure guard function; it introduces no new state.
- **Conventional Commits**, scope `desktop` for code (`feat(desktop): …`).
- **i18n:** new keys go in `crates/opencode-i18n/locales/rune/en.json` only; other locales fall back (am.json carries 405/972 keys). Locale keys must exist in en.json (tables-check).
- **No personal paths/hostnames** in code (guardrails).
- **wasm32 split-brain:** feature functions are reached through `dispatch!`/`split` wrappers; mirror the adjacent `first_steerable` wiring exactly.
- Work on branch `dev` in `~/repos/opencode`. Do NOT commit the pre-existing unrelated dirty files (`bun.lock`, `package.json`, `packages/cli/package.json`, `*.tsbuildinfo`) — stage only files this plan touches.
- All cargo/script commands run with `packages/desktop` as the working directory.

## Review Focus

Failure modes most likely to bite; each is pinned by a manual verification step in the owning task (no test suite exists in this workspace):

1. Second Enter with **nothing queued** must stay a silent no-op — no interrupt, no phantom send. (Task 3)
2. Race where the agent **finishes between the two Enters** — no interrupt of an idle session; the queued prompt drains normally. (Task 3)
3. A **stop already pending** (Esc pressed just before) — second Enter must not double-fire. (Task 3, `stops.pending` guard)
4. **Empty ⌘⏎** (steer-first-queued), **Alt+Enter** (queue-first), **Esc stop**, and idle-Enter no-op must be unchanged. (Task 3 regression checks)
5. **Multiple queued prompts** — escalation targets the most recently added one, leaving earlier ones queued. (Task 3)
6. **Held Enter** (key repeat) must not trigger the gesture — existing `tx.key_repeat()` suppression covers it; confirm. (Task 3)
7. Hint shows **only** when the tray is visible and the session is busy; tray row animations and height spring stay clean when it appears/disappears. (Task 4)
8. **Session still opening** (first prompt in flight) — empty Enter keeps current hold behavior. (Task 3, `opening` guard)
9. Read-only window: writes fail with the existing toasts; no panic. (Task 3)
10. Web/wasm build still compiles (dispatch-macro paths). (Task 5, best-effort target check)

## File Structure

| File | Change | Responsibility |
|---|---|---|
| `features/inbox/src/queue/mod.rs` | add `newest_steerable` (~8 lines, next to `first_steerable` ~L336) | feature-level selector: last non-pending queued row, Idle-guard |
| `apps/desktop/src/session/inbox/queue/split.rs` | add 1-line `newest_steerable` wrapper (mirrors L276) | dispatch native/wasm |
| `apps/desktop/src/session/inbox/queue/mod.rs` | add `pub fn newest_steerable` (mirrors L100) + `App::escalate_queue` (~18 lines, near `steer_queued` ~L469) | app-level selector + the escalation sequence |
| `apps/desktop/src/session/inbox/send.rs` | add 3-line branch after the Alternate branch (after L192) | gesture trigger |
| `features/inbox/src/queue/view/mod.rs` | add hint row in `build_panel` after the count-label block (~L368) | discoverability hint |
| `crates/opencode-i18n/locales/rune/en.json` | add `rune.queue.escalateHint` (alphabetical: after `rune.queue.changeFailed` ~L467) | hint copy |

---

### Task 1: Design + plan docs commit

**Files:**
- Create (already written): `docs/superpowers/specs/2026-12-31-queue-then-interrupt-design.md`, `docs/superpowers/plans/2026-12-31-queue-then-interrupt.md` (repo root)

- [ ] **Step 1: Commit the docs**

```bash
cd ~/repos/opencode
git add docs/superpowers/
git commit -m "docs: add queue-then-interrupt design and plan"
```

---

### Task 2: `newest_steerable` selector

**Files:**
- Modify: `packages/desktop/features/inbox/src/queue/mod.rs` (after `first_steerable`, ~L340)
- Modify: `packages/desktop/apps/desktop/src/session/inbox/queue/split.rs` (next to `first_steerable`, L276)
- Modify: `packages/desktop/apps/desktop/src/session/inbox/queue/mod.rs` (next to `first_steerable`, L100)

**Interfaces:**
- Consumes: `edit::rows(host, session) -> Vec<machine::Row>` (strip order: oldest/head first, newest/tail last), `machine::Queue::state`/`State::Idle` (re-exported `view::Row`).
- Produces: `opencode_feature_inbox::queue::newest_steerable(host: &dyn QueueHost, session: &str) -> Option<machine::Row>` and app-level `crate::queue::newest_steerable(host: &App, session: &str) -> Option<machine::Row>` — used by Task 3.

- [ ] **Step 1: Add the feature-level selector** in `features/inbox/src/queue/mod.rs`, directly after `first_steerable`, mirroring its guards and doc style:

```rust
/// The row the queue-then-interrupt gesture steers: the newest queued row (the strip's
/// last), when no queue change is in flight. [`first_steerable`]'s mirror from the other end.
pub fn newest_steerable(host: &dyn QueueHost, session: &str) -> Option<machine::Row> {
    if host.queue_ops().get(session).is_some_and(|q| !matches!(q.state, machine::State::Idle)) {
        return None;
    }
    edit::rows(host, session).into_iter().filter(|r| !r.pending).last()
}
```

- [ ] **Step 2: Add the split wrapper** in `apps/desktop/src/session/inbox/queue/split.rs`, one line mirroring L276:

```rust
pub(super) fn newest_steerable(s: &App, sid: &str) -> Option<machine::Row> { dispatch!(s, newest_steerable(s, sid), None) }
```

- [ ] **Step 3: Add the app-level re-export** in `apps/desktop/src/session/inbox/queue/mod.rs`, mirroring L100:

```rust
pub fn newest_steerable(host: &App, session: &str) -> Option<machine::Row> { split::newest_steerable(host, session) }
```

- [ ] **Step 4: Verify compile**

Run: `cd ~/repos/opencode/packages/desktop && cargo check -p lm9-opencode-feature-inbox -p lm9-opencode-desktop`
Expected: no errors. (`send.rs`/`split.rs` stay under the 800-line cap: split.rs +1.)

- [ ] **Step 5: Commit**

```bash
git add packages/desktop/features/inbox/src/queue/mod.rs packages/desktop/apps/desktop/src/session/inbox/queue/split.rs packages/desktop/apps/desktop/src/session/inbox/queue/mod.rs
git commit -m "feat(desktop): add newest-queued row selector for queue escalation"
```

---

### Task 3: The second-Enter escalation gesture

**Files:**
- Modify: `packages/desktop/apps/desktop/src/session/inbox/queue/mod.rs` (App method near `steer_queued`, ~L469)
- Modify: `packages/desktop/apps/desktop/src/session/inbox/send.rs` (3 lines, after the Alternate branch's closing `}` at L192)

**Interfaces:**
- Consumes: Task 2's `newest_steerable`; `App::steer_queued(&mut self, session, id)` (existing, L469); `App::stop_tx(&mut self, tx)` (existing, `stop.rs:64`); `App::busy`, `App::stops.pending`, `App::composer_draft_is_empty` (`send.rs:52`); `crate::queue::row_key` + `crate::queue::launch_row_steer` (existing, used by the Alternate branch at `send.rs:183-189`); `machine::Row::{id, steer_target_key()}`.
- Produces: `App::escalate_queue(&mut self, tx: &mut Tx) -> bool` — true when the gesture fired.

- [ ] **Step 1: Add `App::escalate_queue`** in `apps/desktop/src/session/inbox/queue/mod.rs`, in the `impl App` block next to `steer_queued`. Guard order matters: cheap state first; every guard mirrors an existing pattern (Alternate branch at `send.rs:171-192`, `stop_tx` at `stop.rs:64-71`):

```rust
    /// Queue-then-interrupt: the second plain Enter on an emptied composer while the session is
    /// busy. Flips the newest queued prompt to Steer, then stops the running work with `resume`,
    /// so the server delivers it into the successor run (`stop.rs` header). Returns false when
    /// any guard fails; the caller's normal empty-Enter no-op stands then.
    pub fn escalate_queue(&mut self, tx: &mut Tx) -> bool {
        if self.kernel.slots.get(&crate::add_menu::ADD_MENU).shell() { return false; }
        let Route::Session { id, .. } = (*self.route).clone() else { return false };
        if !self.busy(&id) || self.stops.pending(&id) || self.opening.is_some() || self.dock_shown() { return false; }
        if !self.composer_draft_is_empty() || !self.composer_ext.attach.context.is_empty() { return false; }
        let Some(row) = newest_steerable(self, &id) else { return false };
        let from = crate::queue::row_key(crate::queue::QueueHost::queue_ops(self).get(&id), &row);
        crate::queue::launch_row_steer(self, &id, &from, &row.id, &row.steer_target_key(), tx);
        self.steer_queued(&id, &row.id);
        self.stop_tx(tx);
        true
    }
```

Notes for the implementer:
- `launch_row_steer` before `steer_queued` mirrors the Alternate branch's flight-then-steer order (`send.rs:183-189`).
- Do NOT reorder writes: the serial write lane executes the steer `Write::Deliver` (PATCH inbox) before the `Write::Interrupt` (POST interrupt?resume=true), which is what makes `resume` find the steer at the control boundary. If the interrupt fails, the StopMachine reverts its own UI state within `CONFIRM_SECS` and the steer still delivers at the next step boundary — graceful.
- `stop_tx` internally re-checks `busy`/`stops.pending` and handles all stop UI state (Working→Send, `tail_moves`, speech). Don't duplicate any of it.
- If `Route`/`Tx` imports are missing in this file, they're already used nearby (`steer_queued` area) — match local style.

- [ ] **Step 2: Add the trigger branch** in `apps/desktop/src/session/inbox/send.rs`, immediately after the Alternate branch's closing brace (L192), before `let typed = …` (L193). Keep it ≤4 lines (800-line cap; 13 spare):

```rust
        // Queue-then-interrupt: a second plain Enter on the emptied composer escalates the
        // queue — interrupt the running work and deliver the newest queued prompt into it.
        if mode == SubmitMode::Default && self.escalate_queue(tx) { return; }
```

Placement is deliberate: after the Alternate branch and after the queue-edit/undo confirmations (which return earlier), so `Default` mode with a non-empty draft, editing, or undo states are untouched; when `escalate_queue` returns false, control falls through to today's exact no-op path.

- [ ] **Step 3: Verify compile**

Run: `cd ~/repos/opencode/packages/desktop && cargo check -p lm9-opencode-desktop`
Expected: clean; `send.rs` ≤800 lines.

- [ ] **Step 4: Build and run the app**

Run: `cd ~/repos/opencode/packages/desktop && cargo build -p lm9-opencode-desktop` then launch `./target/debug/opencode-desktop` (restart the user's running instance if one is open — same binary path).

- [ ] **Step 5: Live-verify the gesture and the regressions** (Review Focus 1-6, 8, 9)

1. Open a session; send a prompt that keeps the agent busy for a while (e.g. a long multi-step task).
2. While busy, type a second prompt → Enter. Confirm: it lands in the queue tray; agent keeps working.
3. Press Enter again (composer empty). Confirm: Working flips back to Send, the agent stops, and the queued prompt is delivered and answered.
4. No-queue no-op: with the agent busy and nothing queued, Enter on the empty composer does nothing visible (no interrupt, no toast).
5. Held Enter: hold the key after queuing — repeat suppression prevents a runaway escalation.
6. Multi-item: queue prompt A, then B; second Enter escalates B (newest); A stays queued and delivers afterwards.
7. Regressions: Esc still stops; empty ⌘⏎ still steers the first queued prompt without interrupting; Alt+Enter still queue-fronts while busy; Enter on an idle empty composer is a no-op.
8. Race: queue a prompt right as the agent finishes — no interrupt of an idle session; the prompt delivers normally.

- [ ] **Step 6: Commit**

```bash
git add packages/desktop/apps/desktop/src/session/inbox/queue/mod.rs packages/desktop/apps/desktop/src/session/inbox/send.rs
git commit -m "feat(desktop): interrupt and deliver the newest queued prompt on a second Enter"
```

---

### Task 4: Queue-tray hint

**Files:**
- Modify: `packages/desktop/features/inbox/src/queue/view/mod.rs` (`build_panel`, after the `n > 3` count-label block, ~L368)
- Modify: `packages/desktop/crates/opencode-i18n/locales/rune/en.json` (after `rune.queue.changeFailed`, ~L467)

**Interfaces:**
- Consumes: `build_panel`'s existing `busy` parameter (dock.rs passes `has_queue && s.busy(id)` — exactly the hint condition); existing imports in the file (`hrow`, `text`, `keycap`, `Bind`, `KeycapSize`, `KeycapTone`, `UI_MED`, `p.faint`); `busy` is already part of `PanelInputs`/`panel_version`, so no memo-version change is needed.
- Produces: nothing downstream.

- [ ] **Step 1: Add the i18n key** in `crates/opencode-i18n/locales/rune/en.json`, alphabetically between `rune.queue.changeFailed` and `rune.queue.label`:

```json
"rune.queue.escalateHint": "again to interrupt & send",
```

en.json only — other locales fall back (tables-check only flags locale keys missing from en.json).

- [ ] **Step 2: Add the hint row** in `features/inbox/src/queue/view/mod.rs`, inside `build_panel` right after the `if n > 3 { … queue-count … }` block, following the same tray-child pattern. Static (not clickable — the gesture is the keyboard; row steer buttons already cover pointer paths):

```rust
    // Queue-then-interrupt: the gesture's discoverability hint. `busy` arrives from dock.rs as
    // `has_queue && busy`, and is already a panel_version input, so no memo change is needed.
    if busy {
        tray = tray.child(
            hrow().key("queue-escalate-hint").px(6.0).pt(3.0).pb(2.0).gap(5.0).center_y()
                .child(keycap::chord(p, &Bind::Submit.keycaps(), KeycapSize::Sm, KeycapTone::Row))
                .child(text(opencode_i18n::t!("rune.queue.escalateHint")).font(UI_MED).color(p.faint)),
        );
    }
```

Note: locale staleness under the panel memo is pre-existing (the count label's `plural!` has the same property) — do not add new version inputs.

- [ ] **Step 3: Verify compile + tables-check**

Run: `cd ~/repos/opencode/packages/desktop && cargo check -p lm9-opencode-feature-inbox && scripts/tables-check.sh`
Expected: clean; no i18n coverage complaints.

- [ ] **Step 4: Build, run, live-verify** (Review Focus 7)

1. Rebuild + relaunch the app.
2. Busy session + queue a prompt → hint row appears in the tray above the rows: [Enter keycap] "again to interrupt & send".
3. Session idle (tray empty or queue drained) → hint gone.
4. Watch the tray as rows leave and the hint toggles: no snapping, height spring and row animations clean.
5. With >3 queued rows, both the count label and the hint render correctly together.

- [ ] **Step 5: Commit**

```bash
git add packages/desktop/features/inbox/src/queue/view/mod.rs packages/desktop/crates/opencode-i18n/locales/rune/en.json
git commit -m "feat(desktop): hint the interrupt-again gesture in the queue tray"
```

---

### Task 5: Final checks and handoff

**Files:** none new — verification only.

- [ ] **Step 1: Clippy**

Run: `cd ~/repos/opencode/packages/desktop && scripts/clippy.sh`
Expected: zero diagnostics. Fix anything it flags (do not silence).

- [ ] **Step 2: Size + arch guards**

Run: `scripts/file-size.sh` and `scripts/arch-check.sh`
Expected: no new warnings/errors on touched files (800-line cap intact).

- [ ] **Step 3: Guardrails (pre-PR gate)**

Run: `scripts/guardrails.sh`
Expected: all 14 checks pass. (Required before any PR/push; run it now while the change is fresh.)

- [ ] **Step 4: Best-effort wasm check** (Review Focus 10)

Run: `cargo check -p lm9-opencode-feature-inbox --target wasm32-unknown-unknown` (skip with a note if the target isn't installed; native paths are covered by Steps 1-2).

- [ ] **Step 5: Final debug build for the user's binary**

Run: `cargo build -p lm9-opencode-desktop`
Expected: `./target/debug/opencode-desktop` refreshed — tell the user to restart the app to pick it up.

- [ ] **Step 6: Report**

Summarize: what changed (3 commits + docs), how to use the gesture, what was verified live, and that the running app needs a restart. Do not push or open a PR unless asked.

---

## Self-Review notes

- Spec coverage: gesture (Tasks 2-3), hint (Task 4), verification rules (every task), non-goals untouched (⌘⏎/Alt+Enter/Esc/settings/idle behavior — regression-checked in Task 3 Step 5.7), "most recently queued" target (Task 2 selector), desktop-only scope.
- Type consistency: `newest_steerable` signature identical across the three layers (`-> Option<machine::Row>`); `escalate_queue(&mut self, tx: &mut Tx) -> bool`; `Row` fields `id`/`steer_target_key()` match `first_steerable` usage at `send.rs:183-189`.
- 800-line cap: send.rs +3 lines (790), split.rs +1 (788); everything else has ≥120 lines headroom.
- No tests added anywhere (workspace rule); every verification is a build or a live-run step.