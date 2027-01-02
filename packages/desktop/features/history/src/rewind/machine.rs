//! Thin adapter binding `lm9_opencode_runtime::machines::rewind` to [`SavedDraft`].

use super::SavedDraft;

pub use lm9_opencode_runtime::machines::rewind::{DOUBT_SECS, TIMEOUT_SECS};

pub type Rollback = lm9_opencode_runtime::machines::rewind::Rollback<SavedDraft>;
pub type Operation = lm9_opencode_runtime::machines::rewind::Operation<SavedDraft>;
pub type Doubt = lm9_opencode_runtime::machines::rewind::Doubt<SavedDraft>;
pub type State = lm9_opencode_runtime::machines::rewind::State<SavedDraft>;
pub type SessionRevert = lm9_opencode_runtime::machines::rewind::SessionRevert<SavedDraft>;
pub type Event = lm9_opencode_runtime::machines::rewind::Event<SavedDraft>;
pub type Effect = lm9_opencode_runtime::machines::rewind::Effect<SavedDraft>;
