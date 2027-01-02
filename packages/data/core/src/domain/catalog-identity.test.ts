import { describe, expect, test } from "bun:test"
import { catalogIdentity, publicZenModels } from "./catalog-identity"

describe("public Zen models", () => {
  test("keeps exact offering IDs independently of lab attribution", () => {
    expect(publicZenModels({ data: [{ id: "model-a:global" }, { id: "model-b-free" }] })).toEqual([
      "model-a:global",
      "model-b-free",
    ])
  })

  test("rejects empty or partially invalid listings", () => {
    expect(() => publicZenModels({ data: [] })).toThrow()
    expect(() => publicZenModels({ data: [{ id: "model-a" }, { id: " " }] })).toThrow()
    expect(() => publicZenModels({ data: [{ id: 1 }] })).toThrow()
  })
})

describe("stats catalog identity", () => {
  test("resolves LM9 OpenCode offerings to canonical labs", () => {
    const identity = catalogIdentity({
      models: { "meituan/longcat-2.5-preview": {} },
      providers: {
        opencode: { models: { "longcat-2.5-preview-free": { canonical_model_id: "meituan/longcat-2.5-preview" } } },
        "lm9-opencode-go": {
          models: { "longcat-2.5-preview-free": { canonical_model_id: "meituan/longcat-2.5-preview" } },
        },
      },
    })

    expect(identity.offerings.get("opencode/longcat-2.5-preview-free")).toBe("meituan")
    expect(identity.offerings.get("lm9-opencode-go/longcat-2.5-preview-free")).toBe("meituan")
    expect(identity.models.get("longcat-2.5-preview")).toBe("meituan")
  })

  test("does not guess a lab for a name shared by different canonical models", () => {
    const identity = catalogIdentity({
      models: { "lab-a/model": {}, "lab-b/model": {} },
      providers: {
        opencode: { models: { "model-free": { canonical_model_id: "lab-a/model" } } },
        "lm9-opencode-go": { models: { model: { canonical_model_id: "lab-b/model" } } },
      },
    })

    expect(identity.offerings.get("opencode/model-free")).toBe("lab-a")
    expect(identity.offerings.get("lm9-opencode-go/model")).toBe("lab-b")
    expect(identity.models.has("model")).toBe(false)
  })

  test("accepts provider IDs that are already canonical catalog IDs", () => {
    const identity = catalogIdentity({
      models: { "opencode/direct-model": {} },
      providers: { opencode: { models: { "direct-model": {} } } },
    })

    expect(identity.offerings.get("opencode/direct-model")).toBe("lm9-opencode")
    expect(identity.models.get("direct-model")).toBe("lm9-opencode")
  })

  test("rejects a catalog without published canonical identities", () => {
    expect(() => catalogIdentity({ models: {}, providers: { opencode: { models: { model: {} } } } })).toThrow(
      "Model catalog has no canonical LM9 OpenCode offerings",
    )
  })
})
