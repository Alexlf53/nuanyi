import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pagePath = new URL("../src/app/page.tsx", import.meta.url);

test("marketing home page includes brand copy and primary entry paths", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /杭州暖益科技有限公司/);
  assert.match(source, /服务残障就业与包容招聘/);
  assert.match(source, /http:\/\/localhost:3000\/login/);
  assert.match(source, /href="http:\/\/localhost:3001\/login"/);
  assert.match(source, /微信扫码|小程序即将开放/);
});
