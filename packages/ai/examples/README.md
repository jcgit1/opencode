# Examples

Small runnable programs for every public API of `@lm9opencode/ai`, with the Promise version (`<name>.ts`) next to the
Effect version (`<name>.effect.ts`) wherever the API exists on both entry points. They import only public paths
(`@lm9opencode/ai`, `@lm9opencode/ai/effect`, `@lm9opencode/ai/providers`, `@lm9opencode/ai/apis`).

| Topic                    | Examples                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [basics](basics)         | `text`, `generate`, `stream` and `collect`, conversations, finish reasons, raw events, the message model                                                                             |
| [tools](tools)           | `ai.loop`, tool calls you run yourself, Zod / Valibot / JSON Schema tools, freeform tools, async tools                                                                               |
| [media](media)           | images (and previews, and jobs), speech, transcription (and jobs), video (polled, streamed, jobs), embeddings, decisions, `Media` inputs and asset helpers, media `request` builders |
| [providers](providers)   | built-in providers and package paths, every provider and wire API, `Provider.make`, custom `Api.make`                                                                                |
| [errors](errors)         | the `reason` union, `isRetryable`, `retryAfterMs` and retries, incomplete answers                                                                                                    |
| [http](http)             | client and per-call middleware, timeouts in milliseconds and `Duration`s, `native` options, `http` overlays                                                                          |
| [websocket](websocket)   | a WebSocket pool with `closeIdleAfter` behind `AI.make({ webSocket })` / `WebSocket.Service`                                                                                         |
| [compaction](compaction) | `ai.compact` with the endpoint and the streamed checkpoint                                                                                                                           |
| [testing](testing)       | a fake `fetch` for the Promise API                                                                                                                                                   |

[`tutorial.ts`](tutorial.ts) is a longer walkthrough of the Effect API (`bun examples/tutorial.ts <example>`).

## Running

Each file runs on its own with the provider's key in the environment:

```sh
OPENAI_API_KEY=... bun examples/basics/text.ts
OPENAI_API_KEY=... bun examples/basics/text.effect.ts
```

## How they run in tests

[`test/examples.test.ts`](../test/examples.test.ts) runs every example offline against recorded HTTP and WebSocket
traffic in `test/fixtures/recordings/examples/<topic>/<name>.json`. The examples take their transport from one place:

- A Promise example exports `main(fetch?)` and builds its client with `const ai = AI.make({ fetch })`. With no
  argument that is the default `ai`; the test passes a `fetch` that answers from the cassette. The WebSocket example
  also takes a `connector`.
- An Effect example exports `program`, which needs `AI.Service`, and runs it with `AI.layerFetch` when started
  directly. The test provides `AI.layerWith(<recorded HttpClient>)` instead. An example that builds its own services
  exports `layer(base)` too.

The Promise and Effect versions of an example share one cassette, so they must send the same requests. Without a
cassette, and outside CI, the test records one live with the key from the environment. Media and transcription jobs
replay copies of `xai-video` and `assemblyai-transcription` recordings with the running polls dropped, so replay never
waits between polls; `errors/retry` starts with a hand-written 429.

## Snippets for docs

Mark the part of an example docs should show with `// #region <id>` and `// #endregion`; regions with the same id in
one file join, so a snippet can include the imports. Then:

- `bun script/examples.ts snippets` prints every region as JSON, keyed `<topic>/<file>#<id>` with its file and code,
  for the docs site to read.
- A block in `README.md` preceded by `<!-- example: <topic>/<file>#<id> -->` is that region;
  `bun script/examples.ts readme` refreshes them and the test fails when one is stale.

## Parity with `opencode-ai` (Rust)

Every Promise example here has a Rust twin in `packages/ai-rs/crates/opencode-ai/examples/<topic>_<name>.rs` with the
same `#region` ids and shared cassettes. Intentional differences:

- **TypeScript-only:** `tutorial.ts` (interactive Effect walkthrough).
- **Rust-only:** 14 provider-focused examples (`providers_alibaba.rs`, `providers_amazon_bedrock.rs`,
  `providers_anthropic.rs`, `providers_anthropic_cache.rs`, `providers_anthropic_compatible.rs`,
  `providers_anthropic_pdf.rs`, `providers_azure.rs`, `providers_google.rs`, `providers_google_vertex.rs`,
  `providers_meta.rs`, `providers_minimax.rs`, `providers_moonshot.rs`, `providers_tier1_fleet.rs`, and
  `providers_zai.rs`) demonstrating typed Rust provider handles and per-provider option structs.

## Every export

Generated by `bun script/examples.ts audit` from the runtime exports of each public entry point and the methods of each
`ai`; type-only exports aren't listed. `bun script/examples.ts unused` prints the ones no example uses.

<!-- prettier-ignore-start -->
<!-- audit -->
| Export | Entry points | Promise examples | Effect examples | Coverage |
| --- | --- | --- | --- | --- |
| `AI` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 36 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 37 more | both |
| `AIError` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts), [errors/retry](errors/retry.ts) and 3 more | [providers/custom-api](providers/custom-api.effect.ts) | both |
| `Api` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [providers/custom-api](providers/custom-api.effect.ts) | both |
| `CompactionPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `EffortPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Media` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `MediaPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | — | — | not covered |
| `Message` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 8 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 8 more | both |
| `ModelID` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Provider` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [providers/catalog](providers/catalog.ts), [providers/custom-api](providers/custom-api.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/custom-api](providers/custom-api.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `ProviderID` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | — | [basics/messages](basics/messages.effect.ts) | Effect only |
| `ReasoningEfforts` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ReasoningPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `Secret` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [providers/built-in](providers/built-in.ts) | [providers/built-in](providers/built-in.effect.ts) | both |
| `StreamEvent` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [providers/custom-api](providers/custom-api.ts) | [basics/stream](basics/stream.effect.ts), [providers/custom-api](providers/custom-api.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) and 2 more | both |
| `SystemPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `TextPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolCallPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolDefinition` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolEntry` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolNamespace` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolResultPart` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts) | [basics/messages](basics/messages.effect.ts) | both |
| `ToolResultValue` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | — | — | not covered |
| `WebSocket` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [websocket/pool](websocket/pool.ts) | [websocket/pool](websocket/pool.effect.ts) | both |
| `ai` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts), [basics/text](basics/text.ts) and 8 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 36 more | both |
| `isContextOverflow` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `isRetryable` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [errors/reasons](errors/reasons.ts) | [errors/reasons](errors/reasons.effect.ts) | both |
| `tool` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [tools/async-tools](tools/async-tools.ts), [tools/bash-agent](tools/bash-agent.ts), [tools/freeform](tools/freeform.ts) and 3 more | [tools/async-tools](tools/async-tools.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts), [tools/freeform](tools/freeform.effect.ts) and 3 more | both |
| `ai.media.bytes` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts), [media/inputs](media/inputs.ts) and 1 more | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts), [media/inputs](media/inputs.effect.ts) and 1 more | both |
| `ai.media.base64` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.dataUrl` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.chunks` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/inputs](media/inputs.ts) | [media/inputs](media/inputs.effect.ts) | both |
| `ai.media.materialize` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/inputs](media/inputs.ts), [media/video](media/video.ts) | [media/inputs](media/inputs.effect.ts), [media/video](media/video.effect.ts) | both |
| `ai.media.file` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/decisions](media/decisions.ts), [media/inputs](media/inputs.ts), [media/transcription-jobs](media/transcription-jobs.ts) and 1 more | [media/decisions](media/decisions.effect.ts), [media/inputs](media/inputs.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) and 1 more | both |
| `ai.media.write` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image](media/image.ts), [media/inputs](media/inputs.ts), [media/speech](media/speech.ts) and 1 more | [media/inputs](media/inputs.effect.ts) | both |
| `ai.request` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/messages](basics/messages.ts), [basics/stream](basics/stream.ts) and 3 more | [basics/conversation](basics/conversation.effect.ts), [basics/messages](basics/messages.effect.ts), [basics/stream](basics/stream.effect.ts) and 3 more | both |
| `ai.generate` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/outcomes](basics/outcomes.ts) and 7 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/outcomes](basics/outcomes.effect.ts) and 6 more | both |
| `ai.text` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/text](basics/text.ts), [errors/incomplete](errors/incomplete.ts), [errors/reasons](errors/reasons.ts) and 9 more | [basics/text](basics/text.effect.ts), [errors/incomplete](errors/incomplete.effect.ts), [errors/reasons](errors/reasons.effect.ts) and 8 more | both |
| `ai.stream` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [basics/raw-events](basics/raw-events.ts), [basics/stream](basics/stream.ts) | [basics/raw-events](basics/raw-events.effect.ts), [basics/stream](basics/stream.effect.ts) | both |
| `ai.loop` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [tools/bash-agent](tools/bash-agent.ts), [tools/loop](tools/loop.ts), [tools/schemas](tools/schemas.ts) | [tools/bash-agent](tools/bash-agent.effect.ts), [tools/loop](tools/loop.effect.ts), [tools/schemas](tools/schemas.effect.ts) | both |
| `ai.compact` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [compaction/checkpoint](compaction/checkpoint.ts), [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts), [compaction/endpoint](compaction/endpoint.effect.ts) | both |
| `ai.canCompact` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [compaction/endpoint](compaction/endpoint.ts) | [compaction/checkpoint](compaction/checkpoint.effect.ts) | both |
| `ai.image.request` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.image.generate` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/google-interactions-image](media/google-interactions-image.ts), [media/image](media/image.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [media/image](media/image.effect.ts) | both |
| `ai.image.stream` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image-stream](media/image-stream.ts) | [media/image-stream](media/image-stream.effect.ts) | both |
| `ai.image.start` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.status` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.result` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.image.cancel` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/image-jobs](media/image-jobs.ts) | [media/image-jobs](media/image-jobs.effect.ts) | both |
| `ai.decide` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/decisions](media/decisions.ts) | [media/decisions](media/decisions.effect.ts) | both |
| `ai.embed` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/embeddings](media/embeddings.ts) | [media/embeddings](media/embeddings.effect.ts) | both |
| `ai.video.request` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.video.generate` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video](media/video.ts) | [media/video](media/video.effect.ts) | both |
| `ai.video.stream` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video-stream](media/video-stream.ts) | [media/video-stream](media/video-stream.effect.ts) | both |
| `ai.video.start` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.status` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.result` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.video.cancel` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/video-jobs](media/video-jobs.ts) | [media/video-jobs](media/video-jobs.effect.ts) | both |
| `ai.speech.request` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.speech.generate` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.speech.stream` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/speech](media/speech.ts) | [media/speech](media/speech.effect.ts) | both |
| `ai.transcription.request` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/requests](media/requests.ts) | [media/requests](media/requests.effect.ts) | both |
| `ai.transcription.generate` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.stream` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription](media/transcription.ts) | [media/transcription](media/transcription.effect.ts) | both |
| `ai.transcription.start` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.status` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.result` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `ai.transcription.cancel` | `@lm9opencode/ai` `@lm9opencode/ai/effect` | [media/transcription-jobs](media/transcription-jobs.ts) | [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `AIErrorReason` | `@lm9opencode/ai/effect` | — | — | not covered |
| `AssistantMessage` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CacheHint` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CacheOptions` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CachePolicy` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CacheTTL` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ChoiceAnswer` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ChoiceQuestion` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ChoiceValue` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CompactionCheckpointResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `CompactionResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ContentBlockID` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ContentPart` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionAnswer` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionErrorAnswer` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionErrorReason` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionJsonPart` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionMediaPart` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionPart` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionQuestion` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `DecisionTextPart` | `@lm9opencode/ai/effect` | — | — | not covered |
| `EmbeddingModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `EmbeddingResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `EmbeddingValue` | `@lm9opencode/ai/effect` | — | — | not covered |
| `FinishDetails` | `@lm9opencode/ai/effect` | — | — | not covered |
| `FinishEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `FinishReason` | `@lm9opencode/ai/effect` | — | — | not covered |
| `Freeform` | `@lm9opencode/ai/effect` | — | — | not covered |
| `GenerationOptions` | `@lm9opencode/ai/effect` | — | — | not covered |
| `HttpContext` | `@lm9opencode/ai/effect` | — | — | not covered |
| `HttpRateLimitDetails` | `@lm9opencode/ai/effect` | — | — | not covered |
| `HttpTimeout` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ImageAspectRatio` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ImageEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ImageModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ImageResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `JsonSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `LanguageModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `MediaEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `MessageRole` | `@lm9opencode/ai/effect` | — | — | not covered |
| `NativeMetadata` | `@lm9opencode/ai/effect` | — | — | not covered |
| `NativeOptions` | `@lm9opencode/ai/effect` | — | — | not covered |
| `PartialResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `PredicateAnswer` | `@lm9opencode/ai/effect` | — | — | not covered |
| `PredicateQuestion` | `@lm9opencode/ai/effect` | — | — | not covered |
| `RawEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ReasoningDeltaEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ReasoningEffort` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ReasoningEndEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ReasoningStartEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `RequestEncoding` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ResponseID` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ScoreAnswer` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ScoreQuestion` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SpeechEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SpeechModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SpeechResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SpeechTimestamp` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SpeechVoice` | `@lm9opencode/ai/effect` | — | — | not covered |
| `StepFinishEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `StepStartEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `SystemMessage` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TextDeltaEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TextEndEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TextStartEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TimeoutScope` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolCallEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolCallID` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolChanges` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolChoice` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolFailure` | `@lm9opencode/ai/effect` | — | [tools/bash-agent](tools/bash-agent.effect.ts) | Effect only |
| `ToolInputDeltaEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolInputEndEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolInputErrorEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolInputStartEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolMessage` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolResultEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ToolRuntime` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionSegment` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionTimestamps` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TranscriptionWord` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TransportOperation` | `@lm9opencode/ai/effect` | — | — | not covered |
| `TransportType` | `@lm9opencode/ai/effect` | — | — | not covered |
| `Usage` | `@lm9opencode/ai/effect` | — | — | not covered |
| `UserMessage` | `@lm9opencode/ai/effect` | — | — | not covered |
| `VideoAspectRatio` | `@lm9opencode/ai/effect` | — | — | not covered |
| `VideoEvent` | `@lm9opencode/ai/effect` | — | — | not covered |
| `VideoModelSchema` | `@lm9opencode/ai/effect` | — | — | not covered |
| `VideoResponse` | `@lm9opencode/ai/effect` | — | — | not covered |
| `ChatCompletions` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts), [providers/provider-make](providers/provider-make.ts) | [providers/catalog](providers/catalog.effect.ts), [providers/provider-make](providers/provider-make.effect.ts) | both |
| `CohereChat` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Converse` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Gemini` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Interactions` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Messages` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `MistralChat` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIEmbeddings` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `OpenAIImages` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Responses` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `SystemOne` | `@lm9opencode/ai/apis` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `Extraction` | `@lm9opencode/ai/experimental` | — | — | not covered |
| `ExtractionResponse` | `@lm9opencode/ai/experimental` | — | — | not covered |
| `Realtime` | `@lm9opencode/ai/experimental` | — | — | not covered |
| `cloudflareWorkersAIExtractionModel` | `@lm9opencode/ai/experimental` | — | — | not covered |
| `alibaba` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `amazonBedrock` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `anthropic` | `@lm9opencode/ai/providers` | [providers/built-in](providers/built-in.ts), [tools/bash-agent](tools/bash-agent.ts) | [providers/built-in](providers/built-in.effect.ts), [tools/bash-agent](tools/bash-agent.effect.ts) | both |
| `anthropicCompatible` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `assemblyai` | `@lm9opencode/ai/providers` | [media/requests](media/requests.ts), [media/transcription-jobs](media/transcription-jobs.ts) | [media/requests](media/requests.effect.ts), [media/transcription-jobs](media/transcription-jobs.effect.ts) | both |
| `azure` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `baseten` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `byteplus` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cartesia` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cerebras` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareAIGateway` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cloudflareWorkersAI` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `cohere` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepgram` | `@lm9opencode/ai/providers` | [media/requests](media/requests.ts), [media/speech](media/speech.ts), [providers/catalog](providers/catalog.ts) | [media/requests](media/requests.effect.ts), [media/speech](media/speech.effect.ts), [providers/catalog](providers/catalog.effect.ts) | both |
| `deepinfra` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `deepseek` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `digitalocean` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `elevenlabs` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `fireworks` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `google` | `@lm9opencode/ai/providers` | [media/google-interactions-image](media/google-interactions-image.ts), [providers/built-in](providers/built-in.ts) | [media/google-interactions-image](media/google-interactions-image.effect.ts), [providers/built-in](providers/built-in.effect.ts) | both |
| `googleVertex` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `groq` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `meta` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `minimax` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `mistral` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `moonshot` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openai` | `@lm9opencode/ai/providers` | [basics/conversation](basics/conversation.ts), [basics/generate](basics/generate.ts), [basics/messages](basics/messages.ts) and 28 more | [basics/conversation](basics/conversation.effect.ts), [basics/generate](basics/generate.effect.ts), [basics/messages](basics/messages.effect.ts) and 27 more | both |
| `openaiCompatible` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `opencode` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `openrouter` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `togetherai` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `typesafeAI` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `venice` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `vercelAIGateway` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `volcengine` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `xai` | `@lm9opencode/ai/providers` | [media/requests](media/requests.ts), [media/video-jobs](media/video-jobs.ts), [media/video-stream](media/video-stream.ts) and 1 more | [media/requests](media/requests.effect.ts), [media/video-jobs](media/video-jobs.effect.ts), [media/video-stream](media/video-stream.effect.ts) and 1 more | both |
| `zai` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
| `zaiCodingPlan` | `@lm9opencode/ai/providers` | [providers/catalog](providers/catalog.ts) | [providers/catalog](providers/catalog.effect.ts) | both |
<!-- /audit -->
<!-- prettier-ignore-end -->
