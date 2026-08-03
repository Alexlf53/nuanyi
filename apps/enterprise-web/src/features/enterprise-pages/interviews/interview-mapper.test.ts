import assert from 'node:assert/strict';
import test from 'node:test';

import {
  InterviewStatus,
  type EnterpriseInterviewListItemDto,
} from '@nuanyi/shared-kernel';

import { fromEnterpriseInterviewListItemDto } from './interview-mapper';

test('面试列表保留邀请负责人且不再映射最近动作', () => {
  const dto = {
    interviewId: 'interview-1',
    applicationId: 'application-1',
    status: InterviewStatus.Accepted,
    interviewTime: '2026-08-03T10:00:00.000Z',
    interviewMethod: 'online',
    contactName: '李招聘',
    statusHistory: [],
    createdAt: '2026-08-01T10:00:00.000Z',
    updatedAt: '2026-08-03T10:00:00.000Z',
    job: {
      jobId: 'job-1',
      jobGroupId: 'job-group-1',
      title: '产品经理',
    },
    company: {
      companyId: 'company-1',
      companyName: '暖益科技',
    },
    candidate: {
      userId: 'candidate-1',
      name: '张三',
    },
  } satisfies EnterpriseInterviewListItemDto;

  const record = fromEnterpriseInterviewListItemDto(dto);

  assert.equal(record.contactName, '李招聘');
  assert.equal(Object.hasOwn(record, 'latestActionSummary'), false);
});
