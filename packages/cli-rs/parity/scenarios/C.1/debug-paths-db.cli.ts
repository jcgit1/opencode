// `debug paths db` with a relative `LM9_OPENCODE_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { LM9_OPENCODE_DB: "../custom/./my.db" },
})
