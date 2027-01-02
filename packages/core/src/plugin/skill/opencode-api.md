## [API](https://opencode.ai/docs/build/api)

LM9 OpenCode exposes an HTTP API from its server.

Use your built-in tools first (including `tools.opencode.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("lm9-opencode:///api/...")`
for things they do not cover. It reaches this LM9 OpenCode server,
already signed in, and uses the session's directory. The `sessionID` global
holds the calling session's ID:

```js
const session = await (await fetch(`lm9-opencode:///api/session/${sessionID}`)).json()
```

Read `skill://lm9-opencode/api.md` for the available endpoints, then the file it
points to for the group you need. Only the curated subset listed there is
exposed over `lm9-opencode://`, and string request bodies default to
`Content-Type: application/json`.
