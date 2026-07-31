import assert from 'node:assert/strict';
import {
  createResumeEditForm,
  mapMiniappResumeResponse,
  mapResumeEditFormToSaveRequest,
  type MiniappResumeDto
} from '../src/adapters/miniapp-resume-mapper.ts';
import { createResumeExperienceEditor } from '../src/pages/resume/edit-experience.ts';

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
    educationExperiences: [{ school: '杭州职业技术学院', degree: '大专', major: '电子商务' }],
    workExperiences: [{ company: '暖益服务中心', title: '客服助理', description: '处理客户咨询', achievement: '将首次响应时长缩短至 2 分钟', performance: '连续两个季度服务评分第一' }],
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
assert.equal(viewModel?.workExperiences[0]?.achievement, '将首次响应时长缩短至 2 分钟');
assert.equal(viewModel?.workExperiences[0]?.performance, '连续两个季度服务评分第一');

const experienceEditor = createResumeExperienceEditor();
experienceEditor.startEditExperience('work', 0, viewModel);
assert.equal(experienceEditor.workDraft.achievement, '将首次响应时长缩短至 2 分钟');
assert.equal(experienceEditor.workDraft.performance, '连续两个季度服务评分第一');
experienceEditor.workDraft.achievement = '完成客服知识库改版';
const updatedWorkExperiences: MiniappResumeDto['experienceSummary']['workExperiences'] = [];
experienceEditor.applyWorkDraft(updatedWorkExperiences);
assert.deepEqual(updatedWorkExperiences, [{
  company: '暖益服务中心',
  title: '客服助理',
  description: '处理客户咨询',
  achievement: '完成客服知识库改版',
  performance: '连续两个季度服务评分第一',
  startMonth: '',
  endMonth: '',
  isCurrent: false,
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
