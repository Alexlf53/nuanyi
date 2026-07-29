import assert from 'node:assert/strict';
import test from 'node:test';

import { buildEnterpriseJobStatusTabItems } from '../jobs-management-board.config';
import { getDefaultEnterpriseJobAddress } from './job-publish-address-book';

test('职位列表将默认的全部状态放在首位', () => {
  const items = buildEnterpriseJobStatusTabItems({
    draft: 1,
    pending_audit: 2,
    audit_rejected: 3,
    approved: 4,
    published: 5,
    offline: 6,
  });

  assert.equal(items[0]?.key, 'all');
  assert.equal(items[0]?.label, '全部 (21)');
});

test('新建职位默认使用已认证公司的注册地址', () => {
  assert.deepEqual(
    getDefaultEnterpriseJobAddress([
      {
        id: 'company-registered-address',
        label: '公司注册地址',
        province: '江苏省',
        city: '苏州市',
        district: '工业园区',
        address: '星湖街 328 号 A 座',
        isRegisteredAddress: true,
      },
    ]),
    {
      id: 'company-registered-address',
      label: '公司注册地址',
      province: '江苏省',
      city: '苏州市',
      district: '工业园区',
      address: '星湖街 328 号 A 座',
      isRegisteredAddress: true,
    },
  );
});
