import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@lm9opencode/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@lm9opencode/protocol/client"
import { Agent } from "@lm9opencode/schema/agent"
import { Artifact } from "@lm9opencode/schema/artifact"
import { Automation } from "@lm9opencode/schema/automation"
import { BlobStore } from "@lm9opencode/schema/blob-store"
import { Command } from "@lm9opencode/schema/command"
import { Config } from "@lm9opencode/schema/config"
import { Credential } from "@lm9opencode/schema/credential"
import { Event } from "@lm9opencode/schema/event"
import { EventLog } from "@lm9opencode/schema/event-log"
import { FileDiff } from "@lm9opencode/schema/file-diff"
import { FileSystem } from "@lm9opencode/schema/filesystem"
import { Form } from "@lm9opencode/schema/form"
import { Generate } from "@lm9opencode/schema/generate"
import { Instruction } from "@lm9opencode/schema/instruction"
import { InstructionEntry } from "@lm9opencode/schema/instruction-entry"
import { Integration } from "@lm9opencode/schema/integration"
import { Job } from "@lm9opencode/schema/job"
import { Location } from "@lm9opencode/schema/location"
import { Mcp } from "@lm9opencode/schema/mcp"
import { Model } from "@lm9opencode/schema/model"
import { Money } from "@lm9opencode/schema/money"
import { Permission } from "@lm9opencode/schema/permission"
import { PermissionSaved } from "@lm9opencode/schema/permission-saved"
import { Plugin } from "@lm9opencode/schema/plugin"
import { Project } from "@lm9opencode/schema/project"
import { Worktree } from "@lm9opencode/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@lm9opencode/schema/prompt"
import { PromptInput } from "@lm9opencode/schema/prompt-input"
import { Provider } from "@lm9opencode/schema/provider"
import { Pty } from "@lm9opencode/schema/pty"
import { Push } from "@lm9opencode/schema/push"
import { PtyTicket } from "@lm9opencode/schema/pty-ticket"
import { Question } from "@lm9opencode/schema/question"
import { Reference } from "@lm9opencode/schema/reference"
import { AbsolutePath, RelativePath } from "@lm9opencode/schema/schema"
import { Session } from "@lm9opencode/schema/session"
import { SessionAsset } from "@lm9opencode/schema/session-asset"
import { SessionContextUsage } from "@lm9opencode/schema/session-context-usage"
import { SessionMessage } from "@lm9opencode/schema/session-message"
import { SessionInbox } from "@lm9opencode/schema/session-inbox"
import { Shell } from "@lm9opencode/schema/shell"
import { Skill } from "@lm9opencode/schema/skill"
import { Snapshot } from "@lm9opencode/schema/snapshot"
import { UsageLimits } from "@lm9opencode/schema/usage-limits"
import { Vcs } from "@lm9opencode/schema/vcs"
import { WebSearch } from "@lm9opencode/schema/websearch"
import { Workspace } from "@lm9opencode/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@lm9opencode/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@lm9opencode/schema/artifact", Artifact),
  ...namespaceTypes("BlobStore", "@lm9opencode/schema/blob-store", BlobStore),
  ...namespaceTypes("Automation", "@lm9opencode/schema/automation", Automation),
  ...namespaceTypes("Command", "@lm9opencode/schema/command", Command),
  ...namespaceTypes("Config", "@lm9opencode/schema/config", Config),
  ...namespaceTypes("Credential", "@lm9opencode/schema/credential", Credential),
  ...namespaceTypes("Event", "@lm9opencode/schema/event", Event),
  ...namespaceTypes("EventLog", "@lm9opencode/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@lm9opencode/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@lm9opencode/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@lm9opencode/schema/form", Form),
  ...namespaceTypes("Generate", "@lm9opencode/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@lm9opencode/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@lm9opencode/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@lm9opencode/schema/integration", Integration),
  ...namespaceTypes("Job", "@lm9opencode/schema/job", Job),
  typeReference("Location.PublicRef", "@lm9opencode/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@lm9opencode/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@lm9opencode/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@lm9opencode/schema/model", Model),
  ...namespaceTypes("Money", "@lm9opencode/schema/money", Money),
  ...namespaceTypes("Permission", "@lm9opencode/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@lm9opencode/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@lm9opencode/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@lm9opencode/schema/project", Project),
  ...namespaceTypes("Worktree", "@lm9opencode/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@lm9opencode/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@lm9opencode/schema/provider", Provider),
  ...namespaceTypes("Pty", "@lm9opencode/schema/pty", Pty),
  ...namespaceTypes("Push", "@lm9opencode/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@lm9opencode/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@lm9opencode/schema/question", Question),
  ...namespaceTypes("Reference", "@lm9opencode/schema/reference", Reference),
  ...namespaceTypes("Session", "@lm9opencode/schema/session", Session),
  ...namespaceTypes("SessionAsset", "@lm9opencode/schema/session-asset", SessionAsset),
  ...namespaceTypes("SessionContextUsage", "@lm9opencode/schema/session-context-usage", SessionContextUsage),
  ...namespaceTypes("SessionMessage", "@lm9opencode/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@lm9opencode/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@lm9opencode/schema/shell", Shell),
  ...namespaceTypes("Skill", "@lm9opencode/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@lm9opencode/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@lm9opencode/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@lm9opencode/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@lm9opencode/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@lm9opencode/schema/workspace", Workspace),
  typeReference("Prompt", "@lm9opencode/schema/prompt", Prompt),
  typeReference("PromptMention", "@lm9opencode/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@lm9opencode/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@lm9opencode/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@lm9opencode/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@lm9opencode/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "OpenCodeEvent",
              import: 'import type { OpenCodeEvent } from "@lm9opencode/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
