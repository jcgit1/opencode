//! Windows: only the hidden last window owns a tray icon. Linux: the first window ready
//! registers one at startup, because tray hosts show a blank placeholder until the app
//! claims the icon. Releasing the slot removes it.

use lm9_opencode_i18n::t;
use lm9_opencode_kernel::Slot;
use rune::{AppHandle, Tray, TrayError, TrayEvent, TrayIcon, TrayItem, TraySpec};

use crate::App;

pub(super) static ICON: Slot<Tray> = Slot::new();

pub(super) fn create(app: AppHandle<App>) -> Result<Tray, TrayError> {
    let product = crate::launch::product();
    // The tray icon is compiled in from the dev/prod asset set; rebuild after
    // changing those PNGs (rustc caches the embedded bytes per content hash).
    let png: &[u8] = if matches!(option_env!("LM9_OPENCODE_RUNE_BUILD_CHANNEL"), Some("stable")) {
        include_bytes!("../../../assets/icon-prod/32x32.png")
    } else {
        include_bytes!("../../../assets/icon-dev/32x32.png")
    };
    let spec = TraySpec::new(product.id(), product.name(), TrayIcon::from_png(png)?)
        .tooltip(product.name())
        .menu(vec![
            TrayItem::action("open", t!("common.open")),
            TrayItem::Separator,
            TrayItem::action("quit", t!("desktop.backgroundNotice.quit")),
        ]);
    Tray::new(spec, move |event| match event {
        TrayEvent::Activate { .. } => app.open(),
        TrayEvent::Menu(id) if id == "open" => app.open(),
        TrayEvent::Menu(id) if id == "quit" => app.update(|s, tx| s.quit(tx)),
        _ => {}
    })
}

/// Linux: register the tray once at startup and hold it in [`ICON`] for the app's lifetime.
/// Every window's `on_ready` calls this; the first call wins.
#[cfg(target_os = "linux")]
pub(super) fn create_at_startup(app: AppHandle<App>) {
    static STARTED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
    if STARTED.swap(true, std::sync::atomic::Ordering::Relaxed) {
        return;
    }
    if let Ok(icon) = create(app.clone()) {
        // Prefer the themed icon (mint O installed under the app id) so the tray host draws it
        // instead of the 32px pixmap, which some panels render as a placeholder.
        icon.set_icon_name(crate::launch::product().linux_id());
        // Holding the tray in the slot keeps the icon registered until the app exits; dropping
        // the slot's value removes it (SNI unregisters with the D-Bus connection).
        app.update(move |s, _| {
            s.kernel.slots.insert(&ICON, icon);
        });
    }
}
