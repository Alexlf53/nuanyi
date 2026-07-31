import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { buildApplicationActionRowItems } from './applications/application-action-row';
import { renderDeliveryApplicationContent } from './applications-management-board.config';
import type { DeliveryDetailRecord, DeliveryRecord } from './applications/delivery-contract';

const delivery = {
  deliveryId: 'application-1',
  jobId: 'job-1',
  candidateId: 'user-1',
  candidateName: '张三',
  avatarUrl: 'https://cdn.example.com/avatar.png',
  mobile: '13800000000',
  maskedMobile: '138****0000',
  gender: '男',
  wechat: 'zhangsan',
  birthMonth: '1995-06',
  city: '杭州',
  resumeEducation: '本科',
  resumeExperience: '3-5年',
  disabilityInfo: '肢体残疾 / 三级',
  disabilityType: '肢体残疾',
  disabilityLevel: '三级',
  certificationStatus: '认证通过',
  expectedPosition: '客服专员',
  expectedCity: '杭州',
  expectedSalary: '6000-8000元/月',
  expectedIndustries: ['互联网/软件/信息技术'],
  jobExpectations: [{
    expectationId: 'expectation-1',
    title: '客服专员',
    cities: ['杭州'],
    salaryExpectation: '6000-8000元/月',
    industries: ['互联网/软件/信息技术'],
  }],
  jobTitle: '客服专员',
  jobCity: '杭州',
  jobSalary: '6000-8000元/月',
  status: 'submitted',
  availableActions: {
    mark_viewed: { enabled: true },
    mark_not_suitable: { enabled: true },
    cancel: { enabled: false },
    invite_interview: { enabled: true },
  },
  statusSource: '企业',
  owner: '企业',
  submittedAt: '2026-07-30 10:00',
  updatedAt: '2026-07-30 10:00',
  accessibilityTags: ['屏幕阅读器'],
  skills: ['沟通'],
  educationSummary: '本科',
  workSummary: '3-5年',
  contactVisibilityNote: '联系方式按授权脱敏展示。',
  latestNote: '暂无最新备注。',
  attachments: [],
  statusHistorySummary: [{
    historyId: 'history-submitted',
    fromStatus: '初始状态',
    toStatus: '已投递',
    sourceType: 'system',
    source: '系统',
    remark: '系统创建投递记录',
    createdAt: '2026-07-30 10:00',
  }, {
    historyId: 'history-viewed',
    fromStatus: '已投递',
    toStatus: '已查看',
    sourceType: 'enterprise',
    source: '企业',
    operator: '企业招聘专员',
    remark: '已查看简历',
    createdAt: '2026-07-30 11:00',
  }],
} as DeliveryDetailRecord;

test('收到的简历投递信息仅展示处理记录', () => {
  const markup = renderToStaticMarkup(renderDeliveryApplicationContent({
    detailDelivery: delivery,
    detailLoading: false,
    onReloadDetail: async () => {},
  }));

  assert.match(markup, /处理记录/);
  assert.doesNotMatch(markup, /投递职位信息/);
  assert.doesNotMatch(markup, /基础信息/);
  assert.doesNotMatch(markup, /求职期望/);
  assert.doesNotMatch(markup, /附件简历/);
  assert.doesNotMatch(markup, /面试结果/);
  assert.match(markup, /张三/);
  assert.match(markup, /操作人：张三/);
  assert.match(markup, /已投递/);
  assert.match(markup, /企业/);
  assert.match(markup, /操作人：企业招聘专员/);
  assert.match(markup, /已查看/);
  assert.doesNotMatch(markup, /初始状态/);
  assert.doesNotMatch(markup, /-&gt;/);
});

test('详情底部操作只保留不合适和邀约面试并使用指定视觉类型', () => {
  const actions = buildApplicationActionRowItems({
    copy: {
      invite: '可邀约',
      cancel: '不可取消',
      markNotSuitable: '可标记不合适',
    },
    delivery,
    isBusy: () => false,
    onAction: async () => {},
  });

  assert.deepEqual(actions.map((action) => action.label), ['不合适', '邀约面试']);
  assert.equal(actions[0].danger, true);
  assert.equal(actions[0].type, 'primary');
  assert.equal(actions[1].type, 'primary');
});
