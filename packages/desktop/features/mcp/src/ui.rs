//! MCP's host adapter; shared controls and dialog chrome live in lm9-opencode-ui.

use rune::{Cx, El};
use lm9_opencode_ui::palette::Pal;
use lm9_opencode_ui::widgets::{DialogSize, Fit};
use crate::McpHost;
pub(crate) use lm9_opencode_ui::widgets::{BODY, LABEL, DIALOG_CLOSE, button, status_row, modal};
pub use lm9_opencode_ui::widgets::{status_ink, status_dot};
pub(crate) use lm9_opencode_ui::dialog::TITLE;

pub(crate) fn dialog_window<H: McpHost + 'static>(s: &H, cx: &Cx<H>) -> [f32; 2] {
    lm9_opencode_ui::widgets::dialog_window(cx, s.zoom())
}

pub(crate) fn fixed_modal(key: &str, p: &Pal, size: DialogSize, win: [f32; 2], card: El) -> Vec<El> {
    lm9_opencode_ui::widgets::sized_modal(key, p, size, Fit::Fixed, win, card)
}
