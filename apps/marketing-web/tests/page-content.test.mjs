import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pagePath = new URL("../src/App.tsx", import.meta.url);

test("DesignPro hero includes required video, brand, copy, and CTA", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /DesignPro/);
  assert.match(source, /hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a\.mp4/);
  assert.match(source, /Seats for Next Program Opening Soon/);
  assert.match(source, /Product Leader\./);
  assert.match(source, /Apply for Next Enrollment/);
});
