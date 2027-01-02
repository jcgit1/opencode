export const available = true

export async function resolveBinary() {
  return process.env.LM9_OPENCODE_PTY_BIN || "lm9-opencode-pty"
}
