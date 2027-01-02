import { createRequire } from "node:module"

declare const LM9_OPENCODE_LIBC: string | undefined

// Lazy: on workerd import.meta.url is undefined and the watcher is never
// loaded, so createRequire must not run at module scope.
export default function load() {
  const require = createRequire(import.meta.url)
  const libc = typeof LM9_OPENCODE_LIBC === "undefined" ? undefined : LM9_OPENCODE_LIBC
  return require(
    process.env.LM9_OPENCODE_PARCEL_WATCHER_PATH ??
      `@parcel/watcher-${process.platform}-${process.arch}${process.platform === "linux" ? `-${libc || "glibc"}` : ""}`,
  )
}
