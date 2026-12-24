import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const headers = readFileSync(resolve(__dirname, "../../public/_headers"), "utf8");

// The _headers rules whose path pattern matches this path
function rulesFor(path: string): string[] {
  return headers.split(/\n(?=\S)/).filter((block) => {
    const pattern = block.split("\n")[0];
    return pattern.startsWith("/")
      && new RegExp(`^${pattern.split("*").map(part => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`).test(path);
  });
}

// Cloudflare answers a missing file with index.html and a 200, and _headers
// rules apply to that response too. With a long Cache-Control, a browser would
// keep the HTML in place of the file. With none, it checks again each time.
describe("_headers cache rules", () => {
  it.each(["/assets/missing.js", "/assets/missing.css"])("sets no Cache-Control on %s", (path) => {
    const rules = rulesFor(path);

    expect(rules.length).toBeGreaterThan(0);
    expect(rules.filter(rule => /^\s+Cache-Control:/im.test(rule))).toEqual([]);
  });
});
