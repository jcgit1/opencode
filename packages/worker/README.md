# lm9-opencode-worker

Pure-Blood worker for [OpenCode](https://github.com/anomalyco/opencode) Devices, built directly on
[`anomalyco/blood-p2p`](https://github.com/anomalyco/blood-p2p) (`p2p_pair`, `p2p_conn`, `p2p_stun`,
`p2p_ice`, `crypto.awslc`). Zero Rust, zero C FFI — compiles to a single ~3.6 MB native binary.

## Install & pair

Run `lm9-opencode pair` on your LM9 OpenCode server, then pass the link or four words to `lm9-opencode-worker join`:

```sh
lm9-opencode-worker join http://192.168.1.20:4096/auth/connect/violin-garden-tiger-lamp
# or just the four words:
lm9-opencode-worker join violin-garden-tiger-lamp
# or interactively (reads from stdin):
lm9-opencode-worker join
```

`join` installs the background login service by default (`systemd --user` on Linux, `launchd`
LaunchAgent on macOS); pass `--no-install` to pair without installing a service.

## Commands

```sh
lm9-opencode-worker join [<link>|<words...>] [--no-install] [--name <name>] [--relay <url>]
lm9-opencode-worker run [--no-udp] [--stun <host:port>]
lm9-opencode-worker start [--no-udp] [--stun <host:port>]
lm9-opencode-worker stop
lm9-opencode-worker status
lm9-opencode-worker install
lm9-opencode-worker uninstall
lm9-opencode-worker stdio
lm9-opencode-worker version [--json]
```

## Build & test (Blood `v0.0.28`)

```sh
export PATH="$(bash scripts/install-toolchain.sh):$PATH"
blood check --all-errors
blood lint
blood test
blood build worker_app.main --release -o ./opencode-worker
```

Live cross-language E2E against Bun `@anomaly/p2p`:

```sh
BLOOD_P2P_LIB=../blood-p2p/.build/libblood_p2p.so \
LM9_OPENCODE_WORKER_BIN=./opencode-worker \
bun interop/blood-p2p-worker.test.ts
```