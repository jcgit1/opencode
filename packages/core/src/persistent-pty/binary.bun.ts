import path from "node:path"
import { install } from "../util/private-executable.js"
import asset from "./pty-binding.js"

export const available = true

export async function resolveBinary(bin: string) {
  if (process.env.LM9_OPENCODE_PTY_BIN) return process.env.LM9_OPENCODE_PTY_BIN
  if (!asset) return "lm9-opencode-pty"
  if (typeof asset === "string") return asset
  const embedded = asset
  return install({
    root: path.join(bin, "lm9-opencode-pty"),
    name: "lm9-opencode-pty",
    version: embedded.version,
    sha256: embedded.sha256,
    read: async () => new Uint8Array(await Bun.file(embedded.path).arrayBuffer()),
  })
}
