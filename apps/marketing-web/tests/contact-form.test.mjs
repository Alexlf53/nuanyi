import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appPath = new URL("../src/App.tsx", import.meta.url);

test("contact form keeps required Chinese validation messages in the single App file", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /请填写联系姓名/);
  assert.match(source, /请填写正确的手机号码/);
  assert.match(source, /请填写企业全称/);
  assert.match(source, /请填写联系人/);
  assert.match(source, /请填写职位/);
  assert.match(source, /请填写正确的联系人电话号码/);
});

test("contact form uses mainland mobile phone validation", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /\^1\[3-9\]\\d\{9\}\$/);
});

test("contact form keeps both intent choices and demo success state", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /我要找工作/);
  assert.match(source, /我要招员工/);
  assert.match(source, /已收到你的联系信息/);
});
