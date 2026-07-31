import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { buildApplicationActionRowItems } from './applications/application-action-row';
import { renderDeliveryDetailContent } from './applications-management-board.config';
import type { DeliveryDetailRecord, DeliveryRecord } from './applications/delivery-contract';
import { fromEnterpriseApplicationDetailDto, type DeliveryApiDetailDto } from './applications/delivery-mapper';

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
  statusHistorySummary: [],
} as DeliveryDetailRecord;

const deliveryDetailDto = {
  applicationId: 'application-1',
  job: { jobId: 'job-1', jobGroupId: 'job-group-1', title: '客服专员' },
  resumeSummary: { userId: 'user-1', name: '张三', mobileMasked: '138****0000', cities: ['杭州'] },
  status: 'submitted',
  statusSource: 'enterprise',
  availableActions: [],
  submittedAt: '2026-07-30T02:00:00.000Z',
  updatedAt: '2026-07-30T02:00:00.000Z',
  company: { companyId: 'company-1', companyName: '暖益' },
  resumeSnapshot: {
    resumeId: 'resume-1',
    userId: 'user-1',
    name: '张三',
    mobileMasked: '138****0000',
    basicInfo: {
      name: '张三',
      mobile: '13800000000',
      avatarUrl: 'https://cdn.example.com/avatar.png',
      gender: '男',
      wechat: 'zhangsan',
      birthMonth: '1995-06',
      highestEducation: '本科',
      workYears: '3-5年',
    },
    disabilityInfo: { disabilityAuthStatus: '认证通过', disabilityType: '肢体残疾', disabilityLevel: '三级' },
    jobExpectations: [{
      expectationId: 'expectation-1',
      title: '客服专员',
      cities: ['杭州'],
      salaryExpectation: '6000-8000元/月',
      industries: ['互联网/软件/信息技术'],
    }, {
      expectationId: 'expectation-2',
      title: '运营专员',
      cities: ['宁波'],
      salaryExpectation: '7000-9000元/月',
      industries: ['互联网/软件/信息技术'],
    }],
    experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
    accessibilityTags: [],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: '2026-07-30T02:00:00.000Z',
  },
  statusHistory: [{
    historyId: 'history-1',
    toStatus: 'viewed',
    sourceType: 'enterprise',
    operatorId: 'account-id-1',
    operatorName: '企业招聘专员',
    createdAt: '2026-07-30T03:00:00.000Z',
  }],
} as DeliveryApiDetailDto;

test('收到的简历详情只展示指定简历字段与残障认证', () => {
  const mappedDelivery = fromEnterpriseApplicationDetailDto(deliveryDetailDto);
  assert.deepEqual(
    {
      avatarUrl: mappedDelivery.avatarUrl,
      gender: mappedDelivery.gender,
      wechat: mappedDelivery.wechat,
      birthMonth: mappedDelivery.birthMonth,
      disabilityType: mappedDelivery.disabilityType,
      disabilityLevel: mappedDelivery.disabilityLevel,
      expectedIndustries: mappedDelivery.expectedIndustries,
      jobExpectations: mappedDelivery.jobExpectations.map((expectation) => expectation.title),
    },
    {
      avatarUrl: 'https://cdn.example.com/avatar.png',
      gender: '男',
      wechat: 'zhangsan',
      birthMonth: '1995-06',
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      expectedIndustries: ['互联网/软件/信息技术'],
      jobExpectations: ['客服专员', '运营专员'],
    },
  );

  const markup = renderToStaticMarkup(renderDeliveryDetailContent({
    detailDelivery: mappedDelivery,
    detailLoading: false,
    onReloadDetail: async () => {},
    onDownloadAttachment: async () => {},
    onRevealContact: async () => '13800000000',
    onClose: () => {},
    onAction: async () => {},
  }));

  for (const text of [
    '基础信息', '头像', '姓名', '手机号', '性别', '微信号', '出生年月', '工作经验', '最高学历',
    '求职期望', '期望职位', '期望城市', '期望薪资', '期望行业',
    '残障认证', '认证状态', '残障类别', '残障等级',
  ]) {
    assert.match(markup, new RegExp(text));
  }

  assert.doesNotMatch(markup, /联系方式与备注/);
  assert.doesNotMatch(markup, /无障碍\s*\/\s*残障信息/);
  assert.doesNotMatch(markup, /所在城市/);
  assert.doesNotMatch(markup, /标记已查看/);
  assert.doesNotMatch(markup, />关闭</);
  assert.match(markup, /aria-label="查看手机号"/);
  assert.match(markup, /aria-label="查看微信号"/);
  assert.equal(mappedDelivery.candidateId, 'user-1');
  assert.equal(mappedDelivery.statusHistorySummary[0]?.operator, '企业招聘专员');
  assert.match(markup, /运营专员/);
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

test('详情操作使用 Drawer footer，内容区不再承载操作按钮', () => {
  const contentMarkup = renderToStaticMarkup(renderDeliveryDetailContent({
    detailDelivery: delivery,
    detailLoading: false,
    onReloadDetail: async () => {},
    onDownloadAttachment: async () => {},
    onRevealContact: async () => '13800000000',
    onClose: () => {},
    onAction: async () => {},
  }));
  const configSource = fs.readFileSync(
    path.join(process.cwd(), 'src/features/enterprise-pages/applications-management-board.config.tsx'),
    'utf8',
  );

  assert.doesNotMatch(contentMarkup, /邀约面试/);
  assert.match(configSource, /footer=\{input\.detailDelivery \? \(/);
  assert.match(configSource, /variant="footer"/);
});

test('列表查看成功后必须刷新列表读模型', () => {
  const boardSource = fs.readFileSync(
    path.join(process.cwd(), 'src/features/enterprise-pages/applications-management-board.tsx'),
    'utf8',
  );
  const openDetailDrawerSource = boardSource.slice(
    boardSource.indexOf('async function openDetailDrawer(record: DeliveryRecord)'),
    boardSource.indexOf('async function handleDownloadAttachment'),
  );

  assert.match(openDetailDrawerSource, /await loadDeliveries\(submittedFilters, \{ showErrorMessage: false, throwOnError: true \}\)/);
});
