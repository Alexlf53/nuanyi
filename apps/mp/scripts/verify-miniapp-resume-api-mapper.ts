import assert from 'node:assert/strict';
import {
  createResumeEditForm,
  mapMiniappResumeResponse,
  mapResumeEditFormToSaveRequest,
  type MiniappResumeDto
} from '../src/adapters/miniapp-resume-mapper.ts';
import { toStoredExpectation } from '../src/adapters/job-expectation-mapper.ts';
import { createResumeExperienceEditor } from '../src/pages/resume/edit-experience.ts';
import { createResumeDisplayData } from '../src/pages/resume/resume-display.ts';

const resumeDto: MiniappResumeDto = {
  resumeId: 'resume-current',
  userId: 'candidate-1',
  basicInfo: {
    name: '李明',
    mobile: '13800000000',
    mobileMasked: '138****0000',
    highestEducation: '大专',
    workYears: '1-3年'
  },
  disabilityInfo: {
    disabilityType: '肢体',
    disabilityLevel: '三级',
    disabilityAuthStatus: '已认证'
  },
  experienceSummary: {
    educationExperiences: [{ school: '杭州职业技术学院', degree: '大专', major: '电子商务', startMonth: '2020-09', endMonth: '2023-06' }],
    workExperiences: [{ company: '暖益服务中心', title: '客服助理', description: '处理客户咨询', performance: '连续两个季度服务评分第一', startMonth: '2023-07', isCurrent: true }],
    skills: ['普通话清晰', '线上客服']
  },
  accessibilityTags: ['无障碍办公'],
  attachments: [
    {
      attachmentId: 'attachment-1',
      fileName: 'liming.pdf',
      fileType: 'application/pdf',
      fileSize: 1024,
      uploadedAt: '2026-07-01T00:00:00.000Z'
    }
  ],
  completion: {
    score: 86,
    missingItems: ['工作经历描述']
  },
  completenessScore: 20,
  missingRequiredFields: ['旧字段不应优先'],
  updatedAt: '2026-07-01T00:00:00.000Z'
};

const viewModel = mapMiniappResumeResponse({ success: true, data: resumeDto });
assert.equal(viewModel?.resumeId, 'resume-current');
assert.equal(viewModel?.basicInfo.name, '李明');
assert.equal(viewModel?.basicInfo.mobileMasked, '138****0000');
assert.equal(viewModel?.completion.score, 86);
assert.deepEqual(viewModel?.completion.missingItems, ['工作经历描述']);
assert.equal(viewModel?.summary.educationCount, 1);
assert.equal(viewModel?.summary.workCount, 1);
assert.equal(viewModel?.summary.attachmentCount, 1);
assert.deepEqual(viewModel?.summary.skills, ['普通话清晰', '线上客服']);
assert.deepEqual(viewModel?.workExperiences[0], {
  id: 'work-1',
  title: '客服助理',
  organization: '暖益服务中心',
  period: '2023-07 - 至今',
  summary: '处理客户咨询',
  performance: '连续两个季度服务评分第一',
  startMonth: '2023-07',
  endMonth: undefined,
  isCurrent: true,
});

const displayData = createResumeDisplayData(viewModel!, [
  toStoredExpectation({
    expectationId: 'expectation-1',
    jobCatalogLeafId: 'job-1',
    jobCatalogLeafName: '客服专员',
    jobCatalogPath: ['客户服务', '客服', '客服专员'],
    provinceCode: '330000',
    provinceName: '浙江省',
    cityCode: '330100',
    cityName: '杭州市',
    salaryMin: 5000,
    salaryMax: 8000,
    industries: ['互联网'],
    isCurrent: true,
    createdAt: '2026-07-01T00:00:00.000Z'
  }),
  toStoredExpectation({
    expectationId: 'expectation-2',
    jobCatalogLeafId: 'job-2',
    jobCatalogLeafName: '文员',
    jobCatalogPath: ['行政', '文职', '文员'],
    provinceCode: '310000',
    provinceName: '上海市',
    cityCode: '310100',
    cityName: '市辖区',
    salaryMin: 6000,
    salaryMax: 9000,
    industries: ['专业服务'],
    isCurrent: false,
    createdAt: '2026-07-02T00:00:00.000Z'
  })
]);
assert.deepEqual(displayData.expectations, [
  { id: 'expectation-1', text: '客服专员 | 浙江省·杭州市 | 5000-8000元' },
  { id: 'expectation-2', text: '文员 | 上海市 | 6000-9000元' }
]);
assert.deepEqual(displayData.workExperiences, [{
  id: 'work-1',
  ariaLabel: '编辑工作经历，暖益服务中心，客服助理',
  fields: [
    { label: '公司名称', value: '暖益服务中心' },
    { label: '职位', value: '客服助理' },
    { label: '任职时间', value: '2023-07 - 至今' }
  ],
  content: { label: '工作内容', value: '处理客户咨询' },
  performance: { label: '工作业绩', value: '连续两个季度服务评分第一' }
}]);
assert.deepEqual(displayData.educationExperiences, [{
  id: 'education-1',
  ariaLabel: '编辑教育经历，杭州职业技术学院，大专',
  fields: [
    { label: '学校名称', value: '杭州职业技术学院' },
    { label: '学历', value: '大专' },
    { label: '专业', value: '电子商务' },
    { label: '在校时间', value: '2020-09 - 2023-06' }
  ]
}]);

const experienceEditor = createResumeExperienceEditor();
experienceEditor.startEditExperience('work', 0, viewModel);
assert.equal(experienceEditor.workDraft.performance, '连续两个季度服务评分第一');
const updatedWorkExperiences: MiniappResumeDto['experienceSummary']['workExperiences'] = [];
experienceEditor.applyWorkDraft(updatedWorkExperiences);
assert.deepEqual(updatedWorkExperiences, [{
  company: '暖益服务中心',
  title: '客服助理',
  description: '处理客户咨询',
  performance: '连续两个季度服务评分第一',
  startMonth: '2023-07',
  endMonth: null,
  isCurrent: true,
}]);

const legacyCompletionViewModel = mapMiniappResumeResponse({
  ...resumeDto,
  completion: undefined,
  completenessScore: 72,
  missingRequiredFields: ['教育经历']
});
assert.equal(legacyCompletionViewModel?.completion.score, 72);
assert.deepEqual(legacyCompletionViewModel?.completion.missingItems, ['教育经历']);

const editForm = createResumeEditForm(viewModel);
assert.deepEqual(editForm, { name: '李明', mobile: '13800000000' });

const saveRequest = mapResumeEditFormToSaveRequest({ name: ' 王芳 ', mobile: ' 13900000000 ' });
assert.deepEqual(saveRequest, {
  basicInfo: {
    name: '王芳',
    mobile: '13900000000'
  }
});

const failedResponse = mapMiniappResumeResponse({ success: false, data: resumeDto });
assert.equal(failedResponse, undefined);

console.info('miniapp resume api mapper verification passed');
