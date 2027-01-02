# C09: the database name in `debug paths`

TypeScript: `databasePath` names the file after the channel embedded at build time (`version.ts`):
`opencode.db` for `latest`, `dev`, `beta`, `next`, and `prod`, else `opencode-<channel>.db`. A build run from
source has channel `local`, so it prints `opencode-local.db`.

Rust: the same rule, `LM9_OPENCODE_DB` and `LM9_OPENCODE_DISABLE_CHANNEL_DB` included, using runtime
`LM9_OPENCODE_CHANNEL`, else the compile-time `LM9_OPENCODE_CHANNEL` baked into `opencode-local`, else `latest`.
A build compiled without `LM9_OPENCODE_CHANNEL` and run without it prints `opencode.db`, the database of a
released client.

Reason: builds compiled without `LM9_OPENCODE_CHANNEL` default to `latest` (whose service and database the
client uses by default), and runtime `LM9_OPENCODE_CHANNEL` still overrides the build channel. The P-CLI
scenario `C.1/debug-paths` sets `LM9_OPENCODE_DISABLE_CHANNEL_DB=1` so both sides print `opencode.db`.
