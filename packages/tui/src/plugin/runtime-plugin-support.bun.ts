import { ensurePluginRuntime, provides } from "@lm9opencode/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@lm9opencode/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@lm9opencode/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
