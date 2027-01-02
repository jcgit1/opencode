//! Row lookup and family costs for a large session catalog.

pub use lm9_opencode_runtime::catalog::*;

pub(crate) static CATALOG: lm9_opencode_kernel::Slot<Catalog> = lm9_opencode_kernel::Slot::new();
