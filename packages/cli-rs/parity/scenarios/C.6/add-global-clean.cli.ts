import { defineCli } from "../../cli/run"

// `mcp add --global` in a home without `~/.config/lm9-opencode`: the directory is created, as TS's
// `Global.Service` does, and the server goes into a new `lm9-opencode.json`.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  collect: ["home/.config/lm9-opencode/lm9-opencode.json", "work/lm9-opencode.json"],
})
