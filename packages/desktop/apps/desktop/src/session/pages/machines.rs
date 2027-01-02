//! Thin adapter binding `lm9_opencode_runtime::machines::pages` to the desktop [`crate::Route`].

pub use lm9_opencode_runtime::machines::pages::{
    Bridge, BridgeEffect, BridgeEvent, HOLD, Histories, History, HistoryEffect, HistoryEvent, Key, LATEST, OpenEvent, Stall,
};

pub type Opening = lm9_opencode_runtime::machines::pages::Opening<crate::Route>;
