#!/usr/bin/env bun
import path from "node:path"
import { pack } from "@lm9opencode/script/pack"

await pack(path.resolve(import.meta.dir, ".."), { types: "./dist/types/" })
