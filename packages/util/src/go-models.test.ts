import { describe, expect, test } from "bun:test"
import { firstAllowedGoModel } from "./go-models.js"

const ref = (item: { providerID: string; modelID: string; status?: string }) => item

describe("firstAllowedGoModel", () => {
  test("skips a model that needs Global regions and returns the next Go model", () => {
    const models = [
      { providerID: "lm9-opencode-go", modelID: "deepseek-v4-pro" },
      { providerID: "lm9-opencode", modelID: "big-pickle" },
      { providerID: "lm9-opencode-go", modelID: "kimi-k3" },
    ]

    expect(firstAllowedGoModel(models, ref)).toBe(models[2]!)
  })

  test("skips deprecated models", () => {
    const models = [
      { providerID: "lm9-opencode-go", modelID: "old-go", status: "deprecated" },
      { providerID: "lm9-opencode-go", modelID: "new-go", status: "active" },
    ]

    expect(firstAllowedGoModel(models, ref)).toBe(models[1]!)
  })

  test("returns nothing when every Go model needs Global regions", () => {
    const models = [
      { providerID: "lm9-opencode-go", modelID: "deepseek-v4-pro" },
      { providerID: "lm9-opencode-go", modelID: "deepseek-v4-flash" },
      { providerID: "lm9-opencode", modelID: "big-pickle" },
    ]

    expect(firstAllowedGoModel(models, ref)).toBeUndefined()
    expect(firstAllowedGoModel([{ providerID: "anthropic", modelID: "claude-sonnet-5" }], ref)).toBeUndefined()
  })
})
