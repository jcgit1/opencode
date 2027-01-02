import type { FileSystem } from "@lm9opencode/core/filesystem"
import { Bus } from "@lm9opencode/core/bus"
import { Image } from "@lm9opencode/core/image"
import { LocationServiceMap } from "@lm9opencode/core/location-service-map"
import { makeLocationServiceMap } from "./location-service-map"
import type { LocationServices } from "@lm9opencode/core/location-services"
import { Plugin } from "@lm9opencode/core/plugin"
import { PluginHooks } from "@lm9opencode/core/plugin/hooks"
import { Skill } from "@lm9opencode/core/skill"
import type { Location } from "@lm9opencode/schema/location"
import { makeGlobalNode } from "@lm9opencode/util/effect/app-node"
import { LayerNode } from "@lm9opencode/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* makeLocationServiceMap(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
