import { expect } from "bun:test"
import fs from "node:fs/promises"
import path from "node:path"
import { Automation } from "@lm9opencode/core/automation"
import { AutomationTable } from "@lm9opencode/core/automation/sql"
import { Config } from "@lm9opencode/core/config"
import { Database } from "@lm9opencode/core/database/database"
import { AppNodeBuilder } from "@lm9opencode/core/effect/app-node-builder"
import { Watcher } from "@lm9opencode/core/filesystem/watcher"
import { LocationServiceMap } from "@lm9opencode/core/location-service-map"
import { PersistentPty } from "@lm9opencode/core/persistent-pty"
import { Project } from "@lm9opencode/core/project"
import { ProjectTable } from "@lm9opencode/core/project/sql"
import { AbsolutePath } from "@lm9opencode/core/schema"
import { LayerNode } from "@lm9opencode/util/effect/layer-node"
import { Global } from "@lm9opencode/util/global"
import { Effect, Layer, Stream } from "effect"
import { tempGlobalLayer } from "./fixture/global"
import { offlineModels } from "./fixture/models"
import { disabledPersistentPtyLayer } from "./fixture/persistent-pty"
import { tmpdirScoped } from "./fixture/tmpdir"
import { testEffect } from "./lib/effect"

let watches = 0

const countingWatcher = Layer.succeed(
  Watcher.Service,
  Watcher.Service.of({
    subscribe: (_target, onReady) =>
      Effect.gen(function* () {
        watches++
        if (onReady) yield* onReady
        return Stream.empty
      }),
  }),
)

const it = testEffect(
  AppNodeBuilder.build(LayerNode.group([Automation.node, Database.node, LocationServiceMap.node, Project.node]), [
    Global.node.replace(tempGlobalLayer),
    Watcher.node.replace(countingWatcher),
    Config.node.replace(Config.configured({ system: false })),
    offlineModels,
    PersistentPty.node.replace(disabledPersistentPtyLayer),
  ]),
)

it.live("lists automations across cold and deleted directories without booting Locations or subscribing watchers", () =>
  Effect.gen(function* () {
    const root = (yield* tmpdirScoped("lm9-opencode-automation-cold-")).path
    const automations = yield* Automation.Service
    const database = yield* Database.Service
    const locations = yield* LocationServiceMap.Service
    const projects = yield* Project.Service

    const enabledA = path.join(root, "repo-a")
    const enabledB = path.join(root, "repo-b")
    const disabledDir = path.join(root, "repo-disabled")
    const deletedDir = path.join(root, "worktrees", "gone")

    yield* Effect.promise(async () => {
      await Promise.all([enabledA, enabledB, disabledDir].map((dir) => fs.mkdir(dir, { recursive: true })))
      await fs.writeFile(path.join(disabledDir, "lm9-opencode.json"), JSON.stringify({ automations: false }))
    })

    yield* database.db
      .insert(ProjectTable)
      .values({ id: Project.ID.global, worktree: AbsolutePath.make(root), sandboxes: [] })
      .onConflictDoNothing()
      .run()
      .pipe(Effect.orDie)

    const now = Date.now()
    const entries = [
      { directory: enabledA, status: "active" as const },
      { directory: `${enabledA}${path.sep}`, status: "active" as const },
      { directory: enabledB, status: "active" as const },
      { directory: disabledDir, status: "active" as const },
      { directory: deletedDir, status: "done" as const },
    ]
    yield* database.db
      .insert(AutomationTable)
      .values(
        entries.map((entry, index) => ({
          id: Automation.ID.make(`aut_cold_${String(index).padStart(2, "0")}`),
          project_id: Project.ID.global,
          directory: entry.directory,
          name: `job-${index}`,
          trigger: { type: "every" as const, every: "1 hour" },
          tz: "UTC",
          action: { type: "code" as const, code: "return" },
          status: entry.status,
          next_due_at: entry.status === "active" ? now + 3_600_000 : null,
          run_count: entry.status === "done" ? 1 : 0,
          time_created: now + index,
          time_updated: now + index,
        })),
      )
      .run()
      .pipe(Effect.orDie)

    watches = 0

    const first = yield* automations.list()
    const second = yield* automations.list()

    expect(first.map((item) => item.directory)).toEqual(
      entries.map((entry) => entry.directory).filter((dir) => dir !== disabledDir),
    )
    expect(second.map((item) => item.id)).toEqual(first.map((item) => item.id))
    expect(yield* Effect.flip(automations.list({ directory: disabledDir }))).toMatchObject({
      _tag: "Automation.DisabledError",
    })
    expect(yield* locations.keys).toEqual([])
    expect(watches).toBe(0)
    expect((yield* projects.list({ archived: true })).map((item) => item.id)).toEqual([Project.ID.global])
  }),
)
