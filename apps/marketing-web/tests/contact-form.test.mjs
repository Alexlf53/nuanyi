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

test("navigation includes all required DesignPro links", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /Home/);
  assert.match(source, /About Us/);
  assert.match(source, /Courses/);
  assert.match(source, /Instructors/);
  assert.match(source, /Testimonials/);
  assert.match(source, /Blog/);
  assert.match(source, /Contact us/);
});
