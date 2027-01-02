import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.LM9_OPENCODE_PASSWORD
  const previousLegacyPassword = process.env.LM9_OPENCODE_SERVER_PASSWORD
  const previousValue = process.env.LM9_OPENCODE_SESSION_ENV_TEST
  process.env.LM9_OPENCODE_PASSWORD = "password"
  process.env.LM9_OPENCODE_SERVER_PASSWORD = "legacy"
  process.env.LM9_OPENCODE_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.LM9_OPENCODE_PASSWORD
  else process.env.LM9_OPENCODE_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.LM9_OPENCODE_SERVER_PASSWORD
  else process.env.LM9_OPENCODE_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.LM9_OPENCODE_SESSION_ENV_TEST
  else process.env.LM9_OPENCODE_SESSION_ENV_TEST = previousValue

  expect(environment.LM9_OPENCODE_PASSWORD).toBeUndefined()
  expect(environment.LM9_OPENCODE_SERVER_PASSWORD).toBeUndefined()
  expect(environment.LM9_OPENCODE_SESSION_ENV_TEST).toBe("included")
})
