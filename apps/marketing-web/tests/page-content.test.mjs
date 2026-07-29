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
  assert.match(source, /care-hero-banner\.png/);
  assert.match(source, /care-service-enterprise\.png/);
  assert.match(source, /\/api\/v1\/marketing\/contact-leads/);
  assert.match(source, /该手机号已注册/);
  assert.doesNotMatch(source, /手机号已注册公司端/);
  assert.doesNotMatch(source, /手机号已注册小程序/);
});
