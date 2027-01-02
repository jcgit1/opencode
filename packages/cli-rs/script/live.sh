#!/bin/sh
# Runs lm9-opencode-native against the elected lm9-opencode background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [lm9-opencode-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(lm9-opencode service status)
LM9_OPENCODE_PASSWORD=$(lm9-opencode service get password)
LM9_OPENCODE_TUI_CHANNEL=dev
export LM9_OPENCODE_PASSWORD LM9_OPENCODE_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin lm9-opencode-native)
exec "$rs/target/debug/opencode-native" "$@" --server "$server"
