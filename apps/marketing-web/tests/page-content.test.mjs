import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pagePath = new URL("../src/App.tsx", import.meta.url);

test("Nuanyi hero includes required video, brand, copy, and CTA", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /暖益科技/);
  assert.match(source, /hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a\.mp4/);
  assert.match(source, /hf_20260703_053131_1ec3dd1c-d627-44fb-ab20-6e1fce41b0d5\.mp4/);
  assert.match(source, /服务残障就业与包容招聘/);
  assert.match(source, /企业端、平台端、微信小程序，一起服务残障就业/);
  assert.match(source, /真实可达\./);
  assert.match(source, /登录/);
  assert.match(source, /小程序/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3002/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3003/);
  assert.match(source, /联系暖益客服/);
  assert.match(source, /企业包容招聘工作台/);
  assert.match(source, /招聘这件事/);
  assert.match(source, /不能只停在发岗位/);
  assert.match(source, /求职者要等反馈/);
  assert.match(source, /残障用工/);
  assert.match(source, /匹配更加精准/);
  assert.match(source, /居家客服外呼/);
  assert.match(source, /在线接待与跟进/);
  assert.match(source, /后台信息录入/);
  assert.match(source, /纸质材料整理/);
  assert.match(source, /20220902_service-jy-1\.png/);
  assert.match(source, /20220902_service-jy-4\.png/);
  assert.match(source, /用人企业/);
  assert.match(source, /就业服务机构/);
  assert.match(source, /残障求职者/);
  assert.match(source, /把岗位和反馈都留住/);
  assert.match(source, /岗位、投递、跟进，都留在暖益/);
});

test("Nuanyi marketing page keeps the original style and adds a separate liquid variant", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /function LiquidVariant/);
  assert.match(source, /window\.location\.pathname === "\/liquid"/);
  assert.match(source, /window\.location\.search\.includes\("style=liquid"\)/);
  assert.match(source, /font-helvetica-now/);
  assert.match(source, /liquid-glass/);
  assert.match(source, /查看原版/);
  assert.match(source, /让招聘\s*<br \/>[\s\S]*真实可达/);
});

test("Nuanyi marketing page adds a separate care-style variant without replacing existing content", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /function CareVariant/);
  assert.match(source, /function CareHeader/);
  assert.match(source, /function CareHero/);
  assert.match(source, /function CareIntro/);
  assert.match(source, /function CareBusinessOverview/);
  assert.match(source, /function CareCases/);
  assert.match(source, /function CareContact/);
  assert.match(source, /function CareField/);
  assert.match(source, /function CareSelect/);
  assert.match(source, /function CareRadio/);
  assert.match(source, /window\.location\.pathname === "\/care"/);
  assert.match(source, /window\.location\.search\.includes\("style=care"\)/);
  assert.match(source, /#F46F45/);
  assert.match(source, /#8BC34A/);
  assert.match(source, /#64CFC8/);
  assert.match(source, /首页/);
  assert.match(source, /业务简介/);
  assert.match(source, /求职案例/);
  assert.match(source, /联系我们/);
  assert.match(source, /岗位发布/);
  assert.match(source, /投递看板/);
  assert.match(source, /面试记录/);
  assert.match(source, /职位审核/);
  assert.match(source, /客服跟进/);
  assert.match(source, /操作留痕/);
  assert.match(source, /岗位浏览/);
  assert.match(source, /简历维护/);
  assert.match(source, /进度提醒/);
  assert.match(source, /用人企业/);
  assert.match(source, /就业服务机构/);
  assert.match(source, /残障求职者/);
  assert.match(source, /企业发布岗位/);
  assert.match(source, /平台审核上架/);
  assert.match(source, /面试反馈沉淀/);
  assert.match(source, /公司名称/);
  assert.match(source, /是否本人求职/);
  assert.match(source, /残障类别/);
  assert.match(source, /有无残疾证/);
  assert.match(source, /src=\{caseItem\.image\}/);
  assert.match(source, /care-hero-banner\.png/);
  assert.match(source, /care-intro-consulting\.png/);
  assert.match(source, /care-service-enterprise\.png/);
  assert.match(source, /care-service-platform\.png/);
  assert.match(source, /care-service-miniapp\.png/);
  assert.match(source, /care-dot-mark/);
  assert.match(source, /让招聘\s*<br \/>[\s\S]*真实可达/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3002/);
  assert.match(source, /http:\/\/127\.0\.0\.1:3003/);
  assert.doesNotMatch(source, /参观・咨询/);
  assert.doesNotMatch(source, /开放预览/);
  assert.doesNotMatch(source, /面向企业・机构/);
  assert.doesNotMatch(source, /网点一览/);
  assert.doesNotMatch(source, /招聘信息/);
  assert.doesNotMatch(source, /const careHeroImage/);
  assert.doesNotMatch(source, /const careIntroImage/);
});

test("Nuanyi marketing contact form submits to the marketing contact leads endpoint", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /VITE_MARKETING_CONTACT_API/);
  assert.match(source, /\/api\/v1\/marketing\/contact-leads/);
  assert.match(source, /fetch\(MARKETING_CONTACT_ENDPOINT/);
  assert.match(source, /提交失败，请稍后重试/);
  assert.match(source, /公司端账号已创建，请使用短信验证码登录并设置密码/);
  assert.match(source, /小程序账号已创建，请使用短信验证码登录并设置密码/);
  assert.match(source, /response\.status !== 409/);
  assert.match(source, /await response\.json\(\)/);
  assert.match(source, /message\?: string/);
  assert.match(source, /手机号已注册公司端/);
  assert.match(source, /手机号已注册小程序/);
  assert.match(source, /setSubmitError\(await getSubmitErrorMessage\(response\)\)/);
  assert.match(source, /setSubmitMessage\(getSuccessMessage\("enterprise"\)\)/);
  assert.match(source, /setSubmitMessage\(getSuccessMessage\("jobseeker"\)\)/);
  assert.match(source, /identity:\s*"enterprise"/);
  assert.match(source, /identity:\s*"jobseeker"/);
  assert.match(source, /companyName/);
  assert.match(source, /contactName/);
  assert.match(source, /position/);
  assert.match(source, /phone/);
  assert.match(source, /jobseekerName/);
  assert.match(source, /jobseekerPhone/);
  assert.match(source, /selfJobSeeking/);
  assert.match(source, /disabilityType/);
  assert.match(source, /disabilityLevel/);
  assert.match(source, /hasCertificate/);
  assert.match(source, /normalizeOptionalSelect/);
  assert.match(source, /return value\.startsWith\("请选择"\) \? "" : value;/);
  assert.match(source, /replace\(/);
  assert.match(source, /\\D/g);
});

test("Nuanyi care contact jobseeker selects start empty and require explicit choice", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /<CareSelect label="是否本人求职" name="selfJobSeeking" options=\{\["", "是", "否"\]\} required \/>/);
  assert.match(source, /<CareSelect label="残障类别" name="disabilityType" options=\{\["", "视力", "听力", "言语", "肢体", "智力", "精神", "多重"\]\} required \/>/);
  assert.match(source, /<CareSelect label="残障等级" name="disabilityLevel" options=\{\["", "一级", "二级", "三级", "四级"\]\} required \/>/);
  assert.match(source, /<CareRadio label="有无残疾证" name="hasCertificate" options=\{\["有", "无"\]\} required \/>/);
  assert.match(source, /<option disabled hidden key=\{`\$\{name\}-placeholder`\} value="">/);
  assert.match(source, /请选择/);
  assert.match(source, /required=\{required\}/);
  assert.match(source, /defaultValue=""/);
  assert.doesNotMatch(source, /<CareSelect label="是否本人求职" name="selfJobSeeking" options=\{\["是", "否"\]\} required \/>/);
});

test("Nuanyi care variant scrolls the contact anchor into view after render", () => {
  const source = readFileSync(pagePath, "utf8");

  assert.match(source, /window\.location\.hash !== "#care-contact"/);
  assert.match(source, /document\.getElementById\("care-contact"\)/);
  assert.match(source, /scrollIntoView\(\{ block: "start" \}\)/);
  assert.match(source, /requestAnimationFrame/);
});
