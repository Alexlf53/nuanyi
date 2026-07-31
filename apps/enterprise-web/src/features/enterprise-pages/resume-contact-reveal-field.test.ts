import assert from 'node:assert/strict';
import test from 'node:test';

import { EnterpriseApiError } from '../enterprise-session/enterprise-api-error';
import { getResumeContactRevealErrorMessage } from './resume-contact-reveal-field';

test('联系方式明文读取被拒绝时提示暂无查看权限', () => {
  assert.equal(
    getResumeContactRevealErrorMessage(new EnterpriseApiError('permission', '暂无权限，请联系管理员', 403)),
    '暂无查看权限',
  );
});
