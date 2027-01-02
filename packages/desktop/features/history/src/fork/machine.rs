//! Thin adapter binding `lm9_opencode_runtime::machines::fork` to [`crate::rewind::SavedDraft`].

use crate::rewind::SavedDraft;

pub use lm9_opencode_runtime::machines::fork::{Surface, TIMEOUT_SECS, Target};

pub type Boundary = lm9_opencode_runtime::machines::fork::Boundary<SavedDraft>;
pub type State = lm9_opencode_runtime::machines::fork::State<SavedDraft>;
pub type Fork = lm9_opencode_runtime::machines::fork::Fork<SavedDraft>;
pub type Event = lm9_opencode_runtime::machines::fork::Event<SavedDraft>;
pub type Effect = lm9_opencode_runtime::machines::fork::Effect<SavedDraft>;
