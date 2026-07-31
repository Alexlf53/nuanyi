import assert from 'node:assert/strict';
import { validateMainlandMobile, validateWechat } from '../src/pages/resume/contact-validation.ts';

assert.equal(validateMainlandMobile('13800138000'), '');
assert.equal(validateMainlandMobile('12800138000'), '请输入正确的11位手机号');
assert.equal(validateMainlandMobile('1380013800'), '请输入正确的11位手机号');
assert.equal(validateWechat('  wechat-id  '), '');
assert.equal(validateWechat('  abc  '), '微信号至少4个字符');

console.info('miniapp resume contact validation passed');
