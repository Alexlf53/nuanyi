import assert from 'node:assert/strict';
import test from 'node:test';
import { AuditStatus, type EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';
import { renderToStaticMarkup } from 'react-dom/server';

import { TalentSearchResumeContent } from './talent-search-resume-drawer';

const resume: EnterprisePublicTalentResumeDto = {
  candidateId: 'candidate-1',
  candidateName: '李明',
  resumeMobile: '13800138000',
  wechat: 'liming_work',
  gender: '男',
  birthMonth: '1995-06',
  avatarUrl: '/api/v1/materials/avatar-1/enterprise',
  highestEducation: '本科',
  workYears: '3-5年',
  jobExpectations: [{
    expectationId: 'expectation-1',
    title: '客服专员',
    cities: ['杭州市'],
    salaryMin: 12000,
    salaryMax: 18000,
  }, {
    expectationId: 'expectation-2',
    title: '数据标注员',
    cities: ['宁波市'],
    salaryMin: 6000,
    salaryMax: 7000,
  }, {
    expectationId: 'expectation-3',
    title: '资料录入员',
    cities: ['绍兴市'],
  }],
  certificationStatus: { value: AuditStatus.Approved, label: '审核通过', tone: 'success', isTerminal: true, description: '认证通过' },
  disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级' },
  accessibilityTags: [],
  skills: [],
  educationExperiences: [
    { school: '浙江大学', degree: '本科', major: '计算机科学', startMonth: '2018-09', endMonth: '2022-06' },
    { school: '浙江工商大学', degree: '大专', major: '电子商务', startMonth: '2015-09', endMonth: '2018-06' },
  ],
  workExperiences: [
    { company: '暖益科技', title: '客服专员', startMonth: '2022-07', endMonth: '2025-06', description: '负责客户服务', performance: '提升服务响应效率' },
    { company: '晴天科技', title: '数据标注员', startMonth: '2019-07', endMonth: '2022-06', description: '负责数据标注', performance: '保持标注准确率' },
  ],
};

test('公开简历将头像和紧凑基础信息渲染在同一卡片，并完整展示期望、经历和中文认证状态', () => {
  const markup = renderToStaticMarkup(<TalentSearchResumeContent resume={resume} />);

  assert.match(markup, /materials\/avatar-1\/enterprise/);
  assert.match(markup, /基础信息/);
  assert.match(markup, /李明/);
  assert.match(markup, /简历手机号/);
  assert.match(markup, /13800138000/);
  assert.match(markup, /aria-label="查看简历手机号"/);
  assert.match(markup, /微信号/);
  assert.match(markup, /liming_work/);
  assert.match(markup, /aria-label="查看微信号"/);
  assert.match(markup, /性别/);
  assert.match(markup, /男/);
  assert.match(markup, /出生年月/);
  assert.match(markup, /1995-06/);
  assert.match(markup, /最高学历/);
  assert.match(markup, /工作经验/);
  assert.match(markup, /求职期望/);
  assert.match(markup, /客服专员 \| 杭州市 \| 12000-18000元/);
  assert.match(markup, /数据标注员 \| 宁波市 \| 6000-7000元/);
  assert.match(markup, /资料录入员 \| 绍兴市 \| 未填写/);
  assert.match(markup, /教育经历/);
  assert.match(markup, /教育经历2/);
  assert.match(markup, /工作经历/);
  assert.match(markup, /工作经历2/);
  assert.match(markup, /2018-09 ～ 2022-06/);
  assert.match(markup, /2022-07 ～ 2025-06/);
  assert.match(markup, /2019-07 ～ 2022-06/);
  assert.match(markup, /工作内容/);
  assert.match(markup, /工作业绩/);
  assert.match(markup, /审核通过/);
  assert.ok(markup.indexOf('基础信息') < markup.indexOf('残障认证'));
  assert.ok(markup.indexOf('残障认证') < markup.indexOf('教育经历'));
  assert.ok(markup.indexOf('教育经历') < markup.indexOf('求职期望'));
  assert.ok(markup.indexOf('求职期望') < markup.indexOf('工作经历'));
});

test('无求职期望仍显示求职期望空态卡片', () => {
  const markup = renderToStaticMarkup(<TalentSearchResumeContent resume={{ ...resume, jobExpectations: [] }} />);

  assert.match(markup, /求职期望/);
  assert.match(markup, /暂无求职期望/);
});
