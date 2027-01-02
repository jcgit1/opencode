import { defineCli } from "../../cli/run"
import { commented } from "./fixture"

// `mcp add --url` with headers edits the existing commented `.opencode/lm9-opencode.jsonc` and keeps its comments.
export default defineCli({
  args: [
    "mcp",
    "add",
    "docs",
    "--url",
    "https://mcp.example.test/mcp",
    "--header",
    "Authorization=Bearer x",
    "--header",
    "X-Team=core",
  ],
  files: { ".opencode/lm9-opencode.jsonc": commented },
  collect: ["work/.opencode/lm9-opencode.jsonc", "work/lm9-opencode.json"],
})
