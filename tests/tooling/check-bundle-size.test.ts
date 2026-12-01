// @vitest-environment node
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const SCRIPT = resolve(__dirname, "../../scripts/check-bundle-size.mjs");

let dir: string | undefined;

afterEach(() => {
  if (dir) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("bundle-size gate", () => {
  it("counts JavaScript in subfolders of build/assets", () => {
    dir = mkdtempSync(join(tmpdir(), "bundle-size-"));
    mkdirSync(join(dir, "build/assets/chunks"), { recursive: true });
    writeFileSync(join(dir, "build/assets/index.js"), "export {};");
    // Random bytes don't compress, so this stays far over the limit
    writeFileSync(join(dir, "build/assets/chunks/large.js"), randomBytes(1_000_000));

    const result = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });

    expect(result.stderr).toContain("[OVER]");
    expect(result.status).toBe(1);
  });
});
