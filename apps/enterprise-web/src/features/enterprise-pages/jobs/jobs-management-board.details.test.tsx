import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { JobAuditStatusText, JobPublishStatusText } from '../jobs-management-board.config';
import { JobDetailDrawerContent } from '../jobs-management-board.dialogs';

const detailJob = {
  jobId: 'job-1',
  title: '客服专员',
  city: '杭州市',
  salaryText: '5k-7k',
  workAddress: '西湖区文三路 90 号',
  description: '处理客户咨询',
  applications: 12,
  auditStatus: 'platform_pending' as const,
  publishStatus: 'not_published' as const,
  updatedAt: '2026-07-30 10:00',
  availableActions: [],
};

test('职位基础信息不展示最后更新时间和收到简历', () => {
  const markup = renderToStaticMarkup(<JobDetailDrawerContent detailJob={detailJob} />);

  assert.doesNotMatch(markup, /最后更新/);
  assert.doesNotMatch(markup, /收到简历/);
  assert.match(markup, /职位名称/);
  assert.match(markup, /经验要求/);
  assert.match(markup, /学历要求/);
});

test('职位详情状态仅展示审核和上下架状态值', () => {
  const markup = renderToStaticMarkup(<>
    <JobAuditStatusText status="platform_pending" />
    <JobPublishStatusText status="not_published" />
  </>);

  assert.match(markup, /待审核/);
  assert.match(markup, /待上架/);
  assert.doesNotMatch(markup, /上下架：/);
});
