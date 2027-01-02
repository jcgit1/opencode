import { Option, Schema } from "effect"

declare const LM9_OPENCODE_VERSION: string
declare const LM9_OPENCODE_CHANNEL: string
declare const LM9_OPENCODE_ARTIFACT: string
declare const LM9_OPENCODE_RELEASE_HIGHLIGHTS: string

const version = typeof LM9_OPENCODE_VERSION === "string" ? LM9_OPENCODE_VERSION : "local"
const channel = typeof LM9_OPENCODE_CHANNEL === "string" ? LM9_OPENCODE_CHANNEL : "local"
const artifact = typeof LM9_OPENCODE_ARTIFACT === "string" ? LM9_OPENCODE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof LM9_OPENCODE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(LM9_OPENCODE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as LM9_OPENCODE_VERSION,
  channel as LM9_OPENCODE_CHANNEL,
  artifact as LM9_OPENCODE_ARTIFACT,
  highlights as LM9_OPENCODE_HIGHLIGHTS,
}
export const LM9_OPENCODE_LOCAL = channel === "local"
