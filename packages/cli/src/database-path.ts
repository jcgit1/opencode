import path from "node:path"
import { LM9_OPENCODE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.LM9_OPENCODE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(LM9_OPENCODE_CHANNEL) ||
    process.env.LM9_OPENCODE_DISABLE_CHANNEL_DB === "1" ||
    process.env.LM9_OPENCODE_DISABLE_CHANNEL_DB === "true"
      ? "lm9-opencode.db"
      : `opencode-${LM9_OPENCODE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
