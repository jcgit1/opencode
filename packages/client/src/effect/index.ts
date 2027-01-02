// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { LM9OpenCode } from "./client.js"

export * from "./generated/index"
export { LM9OpenCode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@lm9opencode/schema/agent"
export { Command } from "@lm9opencode/schema/command"
export { Config } from "@lm9opencode/schema/config"
export { Credential } from "@lm9opencode/schema/credential"
export { Event } from "@lm9opencode/schema/event"
export { EventLog } from "@lm9opencode/schema/event-log"
export { FileSystem } from "@lm9opencode/schema/filesystem"
export { Form } from "@lm9opencode/schema/form"
export { Integration } from "@lm9opencode/schema/integration"
export { Location } from "@lm9opencode/schema/location"
export { Model } from "@lm9opencode/schema/model"
export { Permission } from "@lm9opencode/schema/permission"
export { PermissionSaved } from "@lm9opencode/schema/permission-saved"
export { Project } from "@lm9opencode/schema/project"
export { Worktree } from "@lm9opencode/schema/worktree"
export { Vcs } from "@lm9opencode/schema/vcs"
export { Provider } from "@lm9opencode/schema/provider"
export { Pty } from "@lm9opencode/schema/pty"
export { Question } from "@lm9opencode/schema/question"
export { Reference } from "@lm9opencode/schema/reference"
export { WebSearch } from "@lm9opencode/schema/websearch"
export { AbsolutePath, RelativePath } from "@lm9opencode/schema/schema"
export { Session } from "@lm9opencode/schema/session"
export { SessionInbox } from "@lm9opencode/schema/session-inbox"
export { SessionMessage } from "@lm9opencode/schema/session-message"
export { Skill } from "@lm9opencode/schema/skill"
export { Prompt } from "@lm9opencode/schema/prompt"
export { PromptInput } from "@lm9opencode/schema/prompt-input"
export type { OpenCodeEvent } from "@lm9opencode/protocol/groups/event"
export type OpenCodeClient = Effect.Success<ReturnType<typeof LM9OpenCode.make>>
