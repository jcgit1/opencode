import { defineCli } from "../../cli/run"

// `mcp add --global` writes the global config, not the project's.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  files: { "../home/.config/lm9-opencode/lm9-opencode.jsonc": "{}\n" },
  collect: ["home/.config/lm9-opencode/lm9-opencode.jsonc", "work/lm9-opencode.json"],
})
