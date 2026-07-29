import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appPath = new URL("../src/App.tsx", import.meta.url);

test("Care header keeps the three product entries", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /href: "#care-contact"/);
  assert.match(source, /href: "http:\/\/127\.0\.0\.1:3000"/);
  assert.match(source, /href: "http:\/\/127\.0\.0\.1:3003"/);
});
