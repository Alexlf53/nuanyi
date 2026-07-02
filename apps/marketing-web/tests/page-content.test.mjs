import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pagePath = new URL("../src/App.tsx", import.meta.url);

test("Nuanyi hero includes required video, brand, copy, and CTA", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /暖益科技/);
  assert.match(source, /hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a\.mp4/);
  assert.match(source, /服务残障就业与包容招聘/);
  assert.match(source, /真实可达\./);
  assert.match(source, /联系暖益客服/);
  assert.match(source, /企业包容招聘工作台/);
  assert.match(source, /线上招聘会与直播带岗/);
  assert.match(source, /辅助性就业项目承接/);
  assert.match(source, /校企共建技能通道/);
  assert.match(source, /用人企业/);
  assert.match(source, /就业服务机构/);
  assert.match(source, /残障求职者/);
  assert.match(source, /把岗位和反馈都留住/);
  assert.match(source, /三个场景，老板一看就懂/);
});
