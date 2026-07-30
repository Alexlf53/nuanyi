import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { candidateDetailFieldConfigs, renderCandidateDetailContent } from './candidates-management-board.config';

const detailCandidate = {
  candidateId: 'candidate-1',
  candidateName: '王小明',
  mobile: '13800138000',
  maskedMobile: '138****8000',
  city: '成都市',
  highestEducation: '本科',
  workYears: '3-5年',
  expectedPosition: '产品经理',
  expectedCity: '成都市',
  expectedSalary: '10k-15k',
  disabilityInfo: '肢体残疾 / 四级',
  certificationStatus: '已认证',
  accessibilityTags: ['无障碍通道'],
  skills: ['产品设计'],
  educationSummary: '四川大学',
  workSummary: '产品经理',
  attachmentResumeName: 'resume.pdf',
  detailContactNote: '仅供招聘联系使用',
  latestNote: '已更新',
};

test('搜索场景简历详情隐藏联系方式和附件简历', () => {
  const markup = renderToStaticMarkup(renderCandidateDetailContent({
    detailCandidate,
    detailLoading: false,
    onReloadDetail: async () => undefined,
    fieldConfig: candidateDetailFieldConfigs.talentSearch,
  }));

  assert.doesNotMatch(markup, /手机号/);
  assert.doesNotMatch(markup, /联系方式说明/);
  assert.doesNotMatch(markup, /附件简历/);
  assert.match(markup, /求职期望/);
  assert.match(markup, /教育经历/);
});

test('候选人管理详情保留联系方式和附件简历', () => {
  const markup = renderToStaticMarkup(renderCandidateDetailContent({
    detailCandidate,
    detailLoading: false,
    fieldConfig: candidateDetailFieldConfigs.candidateManagement,
    onReloadDetail: async () => undefined,
  }));

  assert.match(markup, /手机号/);
  assert.match(markup, /联系方式说明/);
  assert.match(markup, /附件简历/);
});
