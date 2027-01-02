# `@lm9opencode/plugin`

Authoring interfaces and runtime loader support for LM9 OpenCode V2 plugins:

- `@lm9opencode/plugin` — [Promise plugin API](./src/README.md)
- `@lm9opencode/plugin/effect` — [Effect plugin API](./src/effect/README.md)
- `@lm9opencode/plugin/rpc` — portable RPC contract definitions
- `@lm9opencode/plugin/tui` — terminal UI plugin API
- `@lm9opencode/plugin/gui-experimental/*` — generated Psychoscript authoring declarations (`opencode.d.ts`, `types/plugin.d.ts`, `types/ui.d.ts`), `tsconfig.json`, and `plugin.schema.json` for LM9 OpenCode Desktop GUI plugins

## Desktop GUI Editor Types And Schema (`@lm9opencode/plugin/gui-experimental/*`)

LM9 OpenCode Desktop loads Psychoscript GUI plugins described by a `plugin.toml` manifest. To get TypeScript/JavaScript IntelliSense and TOML validation inside a Psychoscript plugin folder (for example, a `gui/` subfolder inside a hybrid package) without affecting ESM `@lm9opencode/plugin` server/TUI imports, add a scoped `tsconfig.json` in that folder:

```json
// gui/tsconfig.json
{
  "extends": "@lm9opencode/plugin/gui-experimental/tsconfig.json"
}
```

In `plugin.toml`, point `#:schema` at the bundled JSON schema for editor completion and validation:

```toml
#:schema ../node_modules/@lm9opencode/plugin/gui-experimental/plugin.schema.json
id = "my-plugin"
name = "My Plugin"
version = "0.1.0"
contract = "1.22"
```

> Note: `@lm9opencode/plugin/gui-experimental/*` ships editor declarations, `tsconfig.json`, and `plugin.schema.json` (copied from `packages/desktop/plugins/` during `build` and `pack` so the monorepo keeps a single generated source of truth). Export `./gui-experimental` pointing directly at `plugin.toml` on LM9 OpenCode Desktop (no dual export).

## Packaging And Runtime `effect`

When the LM9 OpenCode CLI loads server or TUI plugins, it resolves imports of `effect`, exported `effect/*` subpaths, and `@lm9opencode/plugin` entrypoints (including imports from dependencies inside a plugin's `node_modules`) to the host's runtime module instances so fibers, loggers, and `Schema` parsers share one copy.

- Declare `"effect": "^4.0.0"` as a `peerDependency` (and `devDependency` for local type-checking and testing) rather than a bundled runtime dependency.
- Do not bundle `effect` into published plugin files; if you build with a bundler, keep `effect` and `effect/*` external. Two copies of `effect` do not share fiber, logger, or `Schema` internals.
- Plugins and their `node_modules` dependencies always receive LM9 OpenCode's host `effect` instance. Use `effect` APIs and module paths compatible with the LM9 OpenCode release you target; dependencies built on another `effect` major (such as Effect 3) are not supported.
- Only public `effect` subpaths are provided. A plugin that imports one of Effect's private `internal` modules fails to load with an error naming the path.
- The compiled LM9 OpenCode binary does not include the Scalar and Swagger UI assets used by Effect's HTTP API docs pages; serving those pages from a plugin shows a notice instead.
