import { Agent } from "@lm9opencode/core/agent"
import { App } from "@lm9opencode/core/app"
import { Artifact } from "@lm9opencode/core/artifact"
import { BlobStore } from "@lm9opencode/core/blob-store"
import { AISDK } from "@lm9opencode/core/aisdk"
import { Automation } from "@lm9opencode/core/automation"
import { Command } from "@lm9opencode/core/command"
import { Config } from "@lm9opencode/core/config"
import { Credential } from "@lm9opencode/core/credential"
import { Database } from "@lm9opencode/core/database/database"
import { aiHttpClient } from "@lm9opencode/core/effect/app-node-platform"
import { Environment } from "@lm9opencode/core/environment/index"
import { FileAccess } from "@lm9opencode/core/file-access"
import { Flag } from "@lm9opencode/core/flag"
import { LayerNodePlatform } from "@lm9opencode/util/effect/app-node-platform"
import { AppProcess } from "@lm9opencode/util/process"
import { LayerNode } from "@lm9opencode/util/effect/layer-node"
import { Bus } from "@lm9opencode/core/bus"
import { FileSystem } from "@lm9opencode/core/filesystem"
import { FSUtil } from "@lm9opencode/util/fs-util"
import { Global } from "@lm9opencode/util/global"
import { Form } from "@lm9opencode/core/form"
import { Generate } from "@lm9opencode/core/generate"
import { InstructionDiscovery } from "@lm9opencode/core/instruction-discovery"
import { Identity } from "@lm9opencode/core/identity"
import { Integration } from "@lm9opencode/core/integration"
import { Job } from "@lm9opencode/core/job"
import { KV } from "@lm9opencode/core/kv"
import { Location } from "@lm9opencode/core/location"
import { Machines } from "@lm9opencode/core/machine/machines"
import { Mcp } from "@lm9opencode/core/mcp/index"
import { Model } from "@lm9opencode/core/model"
import { ModelsDev } from "@lm9opencode/core/models-dev"
import { Npm } from "@lm9opencode/util/npm"
import { Plugin } from "@lm9opencode/core/plugin"
import { PluginHooks } from "@lm9opencode/core/plugin/hooks"
import { ClaudeWebSearch } from "@lm9opencode/core/plugin/provider/claude-agent/claude/websearch"
import { ProviderRefresh } from "@lm9opencode/core/plugin/provider/refresh"
import { Provider } from "@lm9opencode/core/provider"
import { PushList } from "@lm9opencode/core/push/list"
import { PushSender } from "@lm9opencode/core/push/sender"
import { Session } from "@lm9opencode/core/session"
import { SessionInbox } from "@lm9opencode/core/session/inbox"
import { SessionRunnerModel } from "@lm9opencode/core/session/runner/model"
import { SharedCache } from "@lm9opencode/core/shared-cache"
import { InstructionEntry } from "@lm9opencode/core/session/instruction-entry"
import { PersistentPty } from "@lm9opencode/core/persistent-pty"
import { LocationServiceMap } from "@lm9opencode/core/location-service-map"
import { AppNodeBuilder } from "@lm9opencode/core/effect/app-node-builder"
import { Permission } from "@lm9opencode/core/permission"
import { Reference } from "@lm9opencode/core/reference"
import { Rpc } from "@lm9opencode/core/rpc"
import { Skill } from "@lm9opencode/core/skill"
import { SkillDiscovery } from "@lm9opencode/core/skill/discovery"
import { Watcher } from "@lm9opencode/core/filesystem/watcher"
import { Tool } from "@lm9opencode/core/tool"
import { Vcs } from "@lm9opencode/core/vcs"
import { VideoGeneration } from "@lm9opencode/core/video-generation"
import { WebSearch } from "@lm9opencode/core/websearch"
import { Worktree } from "@lm9opencode/core/worktree"
import { WorktreeStrategies } from "@lm9opencode/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    speech: () => Effect.die("unused"),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    transcription: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      aiHttpClient,
      Plugin.node,
      ProviderRefresh.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      ClaudeWebSearch.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Identity.node,
      Integration.node,
      Job.node,
      KV.node,
      Machines.node,
      Mcp.node,
      SessionInbox.node,
      Session.node,
      SessionRunnerModel.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      PushList.node,
      PushSender.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
