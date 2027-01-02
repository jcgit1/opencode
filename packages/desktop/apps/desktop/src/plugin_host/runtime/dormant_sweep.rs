//! Desktop facade re-exporting `lm9_opencode_feature_plugin_dormancy::dormant_sweep`.

#![forbid(unsafe_code)]

pub(super) use lm9_opencode_feature_plugin_dormancy::dormant_sweep::{
    note_in_use, record_matches_active_settings_page,
    route_on_non_ready_server_cover, wake_settings,
};
#[cfg(not(all(target_arch = "wasm32", rune_wasm_split)))]
pub(super) use lm9_opencode_feature_plugin_dormancy::dormant_sweep::{
    poll_active_sleep, sleep_unused,
};

/// Sleeps bundled plugin `id` right after booting it solely to capture a fresh dormant record.
pub(super) fn sleep_recorded(app: &mut crate::App, id: &str) -> bool {
    #[cfg(all(target_arch = "wasm32", rune_wasm_split))]
    {
        super::engine::ready(app).is_some_and(|eng| (eng.dormant_sleep_recorded)(app, id))
    }
    #[cfg(not(all(target_arch = "wasm32", rune_wasm_split)))]
    { lm9_opencode_feature_plugin_dormancy::dormant_sweep::sleep_recorded(app, id) }
}

#[cfg(all(target_arch = "wasm32", rune_wasm_split))]
pub(super) fn sleep_recorded_impl(app: &mut crate::App, id: &str) -> bool {
    lm9_opencode_feature_plugin_dormancy::dormant_sweep::sleep_recorded(app, id)
}

#[cfg(all(target_arch = "wasm32", rune_wasm_split))]
pub(super) fn sleep_unused_impl(app: &mut crate::App) {
    lm9_opencode_feature_plugin_dormancy::dormant_sweep::sleep_unused(app);
}

#[cfg(all(target_arch = "wasm32", rune_wasm_split))]
pub(super) fn poll_active_sleep_impl(app: &mut crate::App, tx: &rune::Tx) -> bool {
    lm9_opencode_feature_plugin_dormancy::dormant_sweep::poll_active_sleep(app, tx)
}
