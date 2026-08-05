import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appPath = new URL("../src/App.tsx", import.meta.url);

test("Care header keeps only the two web login entries", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /href: "https:\/\/qiye\.alexlf\.ccwu\.cc\/login"/);
  assert.match(source, /href: "https:\/\/pingtai\.alexlf\.ccwu\.cc\/login"/);
  assert.doesNotMatch(source, /label: "小程序", href: "#care-contact"/);
  assert.doesNotMatch(source, /http:\/\/127\.0\.0\.1:300[03]/);
});

test("contact form replaces fields with a concise success state after submission", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /提交成功，请注意手机短信/);
  assert.match(source, /CheckCircle2/);
  assert.doesNotMatch(source, /公司端账号已创建/);
  assert.doesNotMatch(source, /小程序账号已创建/);
});

test("contact form reports duplicate phones through a confirmation dialog", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /role="dialog"/);
  assert.match(source, /aria-modal="true"/);
  assert.match(source, />提交失败<\/h3>/);
  assert.match(source, /该手机号已注册，请检查/);
  assert.match(source, />\s*知道了\s*<\/button>/);
  assert.match(source, /CircleX/);
  assert.doesNotMatch(source, /setTimeout/);
  assert.doesNotMatch(source, /role="alert"/);
});

test("jobseeker fields block missing required values before the API request", () => {
  const source = readFileSync(appPath, "utf8");

  assert.match(source, /\[&:user-invalid\]:border-\[#FF4D4F\]/);
  assert.match(source, /<CareSelect label="残障类别" name="disabilityType"[^>]+required/);
  assert.match(source, /<CareSelect label="残障等级" name="disabilityLevel"[^>]+required/);
  assert.match(source, /options=\{\["", "有", "无"\]\}/);
  assert.match(source, /defaultValue=""/);
  assert.match(source, /<option disabled hidden key=\{option\} value="">/);
  assert.ok(source.indexOf('name="jobseekerPhone"') < source.indexOf('name="hasCertificate"'));
  assert.ok(source.indexOf('name="hasCertificate"') < source.indexOf('name="disabilityType"'));
});
