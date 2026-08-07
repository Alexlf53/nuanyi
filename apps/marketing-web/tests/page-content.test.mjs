import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pagePath = new URL("../src/App.tsx", import.meta.url);

test("marketing site renders Care as the only entry", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /export default function App\(\) \{\s*return <CareVariant \/>;\s*\}/);
  assert.doesNotMatch(source, /function LiquidVariant/);
  assert.doesNotMatch(source, /function LegacyMarketingVariant/);
  assert.doesNotMatch(source, /style=liquid/);
  assert.doesNotMatch(source, /style=care/);
});

test("Care keeps the contact API and core content", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /function CareHeader/);
  assert.match(source, /function CareContact/);
  assert.match(source, /marketing-hero-commute\.webp/);
  assert.match(source, /marketing-hero-conversation\.webp/);
  assert.match(source, /marketing-hero-urban-journey\.webp/);
  assert.match(source, /残障就业第一流量入口/);
  assert.match(source, /数字化就业服务平台/);
  assert.match(source, /丰富职位库，需求精准匹配/);
  assert.match(source, /停车数据审核/);
  assert.doesNotMatch(source, /story: "[^"\\n]*\\n/);
  assert.doesNotMatch(source, /whitespace-pre-line/);
  assert.match(source, /new Image\(\)\.src = nextSlide\.src/);
  assert.match(source, /const shouldLoadImage = Math\.abs\(index - activeCase\) <= 1/);
  assert.match(source, /loading="lazy"/);
  assert.match(source, /heroImageReadySource/);
  assert.match(source, /type="image\/webp"/);
  assert.match(source, /let transitionFinished = false/);
  assert.match(source, /scheduleUnlock\(\)/);
  assert.match(source, /\/api\/v1\/marketing\/contact-leads/);
  assert.match(source, /该手机号已注册/);
  assert.doesNotMatch(source, /手机号已注册公司端/);
  assert.doesNotMatch(source, /手机号已注册小程序/);
  assert.doesNotMatch(source, /企业要招人，平台要审核，求职者要等反馈/);
  assert.doesNotMatch(source, /填写信息后，我们会协助您对接合适机会/);
});

test("Care jobseeker selections start without a business value", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /options=\{\["", "有", "无"\]\}/);
  assert.match(source, /options=\{\["", "是", "否"\]\} required/);
  assert.match(source, /options=\{\["", "视力", "听力", "言语", "肢体", "智力", "精神", "多重"\]\} required/);
  assert.match(source, /options=\{\["", "一级", "二级", "三级", "四级"\]\} required/);
  assert.match(source, /defaultValue=""/);
  assert.match(source, /<option disabled hidden key=\{option\} value="">/);
  assert.match(source, /请选择/);
});
