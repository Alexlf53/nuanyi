import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appPath = new URL("../src/App.tsx", import.meta.url);

test("ShinyText uses framer-motion and required gradient colors", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /from "framer-motion"/);
  assert.match(source, /#64CEFB/);
  assert.match(source, /#ffffff/);
  assert.match(source, /duration:\s*3/);
});

test("hero video has autoplay, loop, muted, and playsInline attributes", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /autoPlay/);
  assert.match(source, /loop/);
  assert.match(source, /muted/);
  assert.match(source, /playsInline/);
});

test("navigation includes required Nuanyi sections", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /首页/);
  assert.match(source, /业务/);
  assert.match(source, /企业端/);
  assert.match(source, /平台端/);
  assert.match(source, /小程序/);
  assert.match(source, /登录/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3002/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3003/);
});
