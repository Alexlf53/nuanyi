<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { useLargeText } from '@/composables/useLargeText';
import { createResumeAttachment, loadCurrentResume, saveCurrentResume } from '@/adapters/resume-adapter';
import type { ResumeCenterViewModel } from '@/types/models';
import type {
  ResumeAttachmentViewModel,
  ResumeBasicInfoDto,
  ResumeJobExpectationDto,
  ResumeExperienceSummaryDto,
  SaveMiniappResumeRequestDto
} from '@/adapters/miniapp-resume-mapper';
import {
  getResumeEditPageTitle,
  normalizeResumeEditAction,
  normalizeResumeEditSection,
  type ResumeEditAction,
  type ResumeEditSection
} from './edit-view';

type ExperienceMode = 'list' | 'edit';
type AttachmentDraft = {
  attachmentId?: string;
  name: string;
  sizeText: string;
  statusText: string;
  downloadUrl?: string;
};

type ExperienceDraft = {
  company: string;
  title: string;
  description: string;
  school: string;
  degree: string;
  major: string;
};

const section = ref<ResumeEditSection>('basic');
const { largeTextEnabled } = useLargeText();
const action = ref<ResumeEditAction>('edit');
const returnTo = ref('');
const returnJobId = ref('');
const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(false);
const saving = ref(false);
const saveSucceeded = ref(false);
const experienceMode = ref<ExperienceMode>('list');
const editingIndex = ref<number>(-1);
const attachmentDraft = ref<AttachmentDraft | undefined>();

const basicForm = reactive({
  name: '',
  mobile: '',
  gender: '',
  workYears: '',
  highestEducation: ''
});

const expectationForm = reactive({
  title: '',
  city: '',
  salaryExpectation: '',
  industry: ''
});

const advantageForm = reactive({
  value: ''
});

const skillsForm = reactive({
  value: ''
});

const workDraft = reactive<ExperienceDraft>({
  company: '',
  title: '',
  description: '',
  school: '',
  degree: '',
  major: ''
});

const educationDraft = reactive<ExperienceDraft>({
  company: '',
  title: '',
  description: '',
  school: '',
  degree: '',
  major: ''
});

const pageTitle = computed(() => getResumeEditPageTitle(section.value, action.value));
const completionText = computed(() => {
  const score = resume.value?.completion?.score ?? 0;
  const missing = resume.value?.completion?.missingItems?.[0];
  return missing ? `当前完成度 ${score}%，先补 ${missing}。` : `当前完成度 ${score}%，分段保存后会同步回简历与投递校验。`;
});

const workItems = computed(() => resume.value?.workExperiences ?? []);
const educationItems = computed(() => resume.value?.educationExperiences ?? []);
const skillTags = computed(() => parseMultilineList(skillsForm.value));
const expectationSummary = computed(() => {
  const parts = [expectationForm.title, expectationForm.city, expectationForm.salaryExpectation].filter(Boolean);
  return parts.length ? parts.join(' | ') : '先补岗位、城市和薪资期望';
});
const saveButtonText = computed(() => {
  if ((section.value === 'work' || section.value === 'education') && experienceMode.value === 'list') {
    return section.value === 'work' ? '新增工作经历' : '新增教育经历';
  }

  if (section.value === 'attachment') {
    return saveSucceeded.value ? '继续选择附件简历' : '选择附件简历';
  }

  if (saveSucceeded.value) {
    return '继续完善当前分段';
  }

  return saving.value ? '保存中...' : '保存并返回';
});
const secondaryButtonText = computed(() => {
  if (saveSucceeded.value && returnTo.value === 'application-check' && returnJobId.value) {
    return '回到投递校验';
  }
  if ((section.value === 'work' || section.value === 'education') && experienceMode.value === 'edit') {
    return '返回列表';
  }
  if (saveSucceeded.value) {
    return '回到简历首页';
  }
  return '';
});

async function loadResume() {
  loading.value = true;
  const currentResume = await loadCurrentResume();
  resume.value = currentResume;
  hydrateForms(currentResume);
  loading.value = false;
}

onLoad((query) => {
  section.value = normalizeResumeEditSection(query?.section);
  action.value = normalizeResumeEditAction(query?.action);
  returnTo.value = typeof query?.returnTo === 'string' ? query.returnTo : '';
  returnJobId.value = typeof query?.jobId === 'string' ? query.jobId : '';
  uni.setNavigationBarTitle({ title: pageTitle.value });
  void loadResume();
});

function hydrateForms(currentResume: ResumeCenterViewModel | undefined) {
  saveSucceeded.value = false;
  basicForm.name = normalizeText(currentResume?.basicInfo.name, '姓名待补充');
  basicForm.mobile = currentResume?.basicInfo.mobile ?? '';
  basicForm.gender = normalizeText(currentResume?.basicInfo.genderText, '性别待补充');
  basicForm.workYears = normalizeText(currentResume?.basicInfo.workYears, '工作年限待补充');
  basicForm.highestEducation = normalizeText(currentResume?.basicInfo.highestEducation, '学历待补充');

  expectationForm.title = normalizeText(currentResume?.expectation?.title, '岗位期望待补充');
  expectationForm.city = currentResume?.expectation?.cities?.[0] ?? '';
  expectationForm.salaryExpectation = normalizeText(currentResume?.expectation?.salaryExpectation, '薪资期望待补充');
  expectationForm.industry = currentResume?.expectation?.industries?.[0] ?? '';

  advantageForm.value = normalizeAdvantage(currentResume?.personalAdvantage);
  skillsForm.value = (currentResume?.skills ?? []).join('\n');
  attachmentDraft.value = currentResume?.latestAttachment ? toAttachmentDraft(currentResume.latestAttachment) : undefined;
  resetExperienceEditor('work');
  resetExperienceEditor('education');

  if (section.value === 'work' || section.value === 'education') {
    if (action.value === 'add') {
      startAddExperience(section.value);
    } else {
      experienceMode.value = 'list';
      editingIndex.value = -1;
    }
  }
}

function normalizeText(value: string | undefined, placeholder: string) {
  return value === placeholder ? '' : value ?? '';
}

function normalizeAdvantage(value: string | undefined) {
  return value && !value.includes('待补充') ? value : '';
}

function parseMultilineList(value: string) {
  return value
    .split(/[\n,，、]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildBasicInfoPayload(): ResumeBasicInfoDto {
  return {
    name: basicForm.name.trim(),
    mobile: basicForm.mobile.trim(),
    gender: basicForm.gender.trim() || undefined,
    workYears: basicForm.workYears.trim() || undefined,
    highestEducation: basicForm.highestEducation.trim() || undefined
  };
}

function buildExpectationPayload(): ResumeJobExpectationDto[] {
  return [{
    expectationId: 'current-expectation',
    title: expectationForm.title.trim(),
    cities: expectationForm.city.trim() ? [expectationForm.city.trim()] : [],
    salaryExpectation: expectationForm.salaryExpectation.trim() || undefined,
    industries: expectationForm.industry.trim() ? [expectationForm.industry.trim()] : []
  }];
}

function buildWorkPayload(): ResumeExperienceSummaryDto['workExperiences'] {
  const base = resume.value?.workExperiences ?? [];
  return base.map((item) => ({
    company: item.organization,
    title: item.title === '工作经历' ? undefined : item.title,
    description: item.summary === '工作内容待补充' ? undefined : item.summary
  }));
}

function buildEducationPayload(): ResumeExperienceSummaryDto['educationExperiences'] {
  const base = resume.value?.educationExperiences ?? [];
  return base.map((item) => ({
    school: item.organization,
    degree: item.title === '教育经历' ? undefined : item.title,
    major: item.summary === '专业待补充' ? undefined : item.summary
  }));
}

function startAddExperience(target: 'work' | 'education') {
  experienceMode.value = 'edit';
  editingIndex.value = -1;
  resetExperienceEditor(target);
}

function startEditExperience(target: 'work' | 'education', index: number) {
  experienceMode.value = 'edit';
  editingIndex.value = index;
  if (target === 'work') {
    const current = workItems.value[index];
    workDraft.company = current?.organization ?? '';
    workDraft.title = current?.title === '工作经历' ? '' : current?.title ?? '';
    workDraft.description = current?.summary === '工作内容待补充' ? '' : current?.summary ?? '';
    return;
  }

  const current = educationItems.value[index];
  educationDraft.school = current?.organization ?? '';
  educationDraft.degree = current?.title === '教育经历' ? '' : current?.title ?? '';
  educationDraft.major = current?.summary === '专业待补充' ? '' : current?.summary ?? '';
}

function resetExperienceEditor(target: 'work' | 'education') {
  if (target === 'work') {
    workDraft.company = '';
    workDraft.title = '';
    workDraft.description = '';
    return;
  }

  educationDraft.school = '';
  educationDraft.degree = '';
  educationDraft.major = '';
}

function applyWorkDraft(list: ResumeExperienceSummaryDto['workExperiences']) {
  const nextItem = {
    company: workDraft.company.trim(),
    title: workDraft.title.trim() || undefined,
    description: workDraft.description.trim() || undefined
  };
  if (editingIndex.value >= 0) {
    list.splice(editingIndex.value, 1, nextItem);
    return;
  }
  list.unshift(nextItem);
}

function applyEducationDraft(list: ResumeExperienceSummaryDto['educationExperiences']) {
  const nextItem = {
    school: educationDraft.school.trim(),
    degree: educationDraft.degree.trim() || undefined,
    major: educationDraft.major.trim() || undefined
  };
  if (editingIndex.value >= 0) {
    list.splice(editingIndex.value, 1, nextItem);
    return;
  }
  list.unshift(nextItem);
}

function validateBasic() {
  if (!basicForm.name.trim()) {
    showError('请先填写姓名');
    return false;
  }
  if (!basicForm.mobile.trim()) {
    showError('请先填写手机号');
    return false;
  }
  return true;
}

function validateExpectation() {
  if (!expectationForm.title.trim()) {
    showError('请先填写期望岗位');
    return false;
  }
  if (!expectationForm.city.trim()) {
    showError('请先填写期望城市');
    return false;
  }
  return true;
}

function validateAdvantage() {
  if (!advantageForm.value.trim()) {
    showError('请先填写个人优势');
    return false;
  }
  return true;
}

function validateSkills() {
  if (!skillTags.value.length) {
    showError('请至少填写一项技能');
    return false;
  }
  return true;
}

function validateWorkDraft() {
  if (!workDraft.company.trim()) {
    showError('请先填写公司名称');
    return false;
  }
  if (!workDraft.title.trim()) {
    showError('请先填写职位名称');
    return false;
  }
  return true;
}

function validateEducationDraft() {
  if (!educationDraft.school.trim()) {
    showError('请先填写学校名称');
    return false;
  }
  if (!educationDraft.degree.trim()) {
    showError('请先填写学历');
    return false;
  }
  return true;
}

function showError(title: string) {
  uni.showToast({ title, icon: 'none' });
}

async function submitSave(payload: SaveMiniappResumeRequestDto, successText = '已保存') {
  if (saving.value) {
    return;
  }

  saving.value = true;
  try {
    await saveCurrentResume(payload);
    saveSucceeded.value = true;
    uni.showToast({ title: successText, icon: 'none' });
    await loadResume();
  } catch (error) {
    console.error(error);
    showError('保存失败，请稍后重试');
  } finally {
    saving.value = false;
  }
}

async function handleSave() {
  if (section.value === 'work' || section.value === 'education') {
    if (experienceMode.value === 'list') {
      startAddExperience(section.value);
      return;
    }

    if (section.value === 'work') {
      if (!validateWorkDraft()) {
        return;
      }
      const workExperiences = buildWorkPayload();
      applyWorkDraft(workExperiences);
      await submitSave({ workExperiences }, editingIndex.value >= 0 ? '工作经历已更新' : '工作经历已添加');
      return;
    }

    if (!validateEducationDraft()) {
      return;
    }
    const educationExperiences = buildEducationPayload();
    applyEducationDraft(educationExperiences);
    await submitSave({ educationExperiences }, editingIndex.value >= 0 ? '教育经历已更新' : '教育经历已添加');
    return;
  }

  if (section.value === 'basic') {
    if (!validateBasic()) {
      return;
    }
    await submitSave({ basicInfo: buildBasicInfoPayload() }, '基础信息已保存');
    return;
  }

  if (section.value === 'expectation') {
    if (!validateExpectation()) {
      return;
    }
    await submitSave({ jobExpectations: buildExpectationPayload() }, '求职期望已保存');
    return;
  }

  if (section.value === 'advantage') {
    if (!validateAdvantage()) {
      return;
    }
    showError('个人优势暂不可保存');
    return;
  }

  if (section.value === 'skills') {
    if (!validateSkills()) {
      return;
    }
    await submitSave({ skills: skillTags.value }, '技能已保存');
    return;
  }

  if (section.value === 'attachment') {
    await handleSelectAttachment();
  }
}

function handleCancelExperienceEdit() {
  if (saveSucceeded.value && returnTo.value === 'application-check' && returnJobId.value) {
    uni.redirectTo({ url: `/pages/applications/check?jobId=${encodeURIComponent(returnJobId.value)}` });
    return;
  }
  if (saveSucceeded.value) {
    uni.navigateBack();
    return;
  }
  if (section.value !== 'work' && section.value !== 'education') {
    return;
  }
  experienceMode.value = 'list';
  editingIndex.value = -1;
  resetExperienceEditor(section.value);
}

async function handleDeleteExperience(target: 'work' | 'education', index: number) {
  if (target === 'work') {
    const workExperiences = buildWorkPayload();
    workExperiences.splice(index, 1);
    await submitSave({ workExperiences }, '已删除');
    return;
  }

  const educationExperiences = buildEducationPayload();
  educationExperiences.splice(index, 1);
  await submitSave({ educationExperiences }, '已删除');
}

async function handleSelectAttachment() {
  const chooseFile = uni.chooseMessageFile as undefined | ((options: {
    count: number;
    type: 'file';
    extension: string[];
    success: (result: { tempFiles: Array<{ name: string; size: number }> }) => void;
    fail?: () => void;
  }) => void);

  if (!chooseFile) {
    showError('当前环境暂不支持选择附件');
    return;
  }

  const file = await new Promise<{ name: string; size: number } | undefined>((resolve) => {
    chooseFile({
      count: 1,
      type: 'file',
      extension: ['pdf', 'doc', 'docx'],
      success: ({ tempFiles }) => resolve(tempFiles[0]),
      fail: () => resolve(undefined)
    });
  });

  if (!file) {
    return;
  }

  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !['pdf', 'doc', 'docx'].includes(extension)) {
    showError('附件仅支持 pdf、doc、docx');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showError('附件大小不能超过 10MB');
    return;
  }

  saving.value = true;
  try {
    const attachment = await createResumeAttachment({
      fileName: file.name,
      fileType: extension,
      fileSize: file.size
    });
    saveSucceeded.value = true;
    attachmentDraft.value = toAttachmentDraft(attachment);
    uni.showToast({ title: '附件信息已上传', icon: 'none' });
    await loadResume();
  } catch (error) {
    console.error(error);
    attachmentDraft.value = {
      name: file.name,
      sizeText: `${(file.size / 1024 / 1024).toFixed(1)}MB`,
      statusText: '上传失败，请稍后重试。'
    };
    showError('附件上传失败，请重试');
  } finally {
    saving.value = false;
  }
}

function toAttachmentDraft(attachment: ResumeAttachmentViewModel): AttachmentDraft {
  return {
    attachmentId: attachment.attachmentId,
    name: attachment.fileName,
    sizeText: attachment.fileSizeText,
    statusText: attachment.downloadUrl
      ? `附件信息已同步，更新于 ${attachment.uploadedAt || '刚刚'}。`
      : `附件信息已同步，更新于 ${attachment.uploadedAt || '刚刚'}；当前还不能直接下载。`,
    downloadUrl: attachment.downloadUrl
  };
}
</script>

<template>
  <view class="ny-page resume-edit-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在加载简历信息', description: '正在读取你的简历内容。' }" />

    <template v-else>
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__title">{{ pageTitle }}</text>
        <text class="resume-edit-page__summary">{{ completionText }}</text>
      </view>

      <view v-if="section === 'basic'" class="resume-edit-page__card resume-edit-page__form-card">
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">姓名</text>
          <input v-model="basicForm.name" class="resume-edit-page__input" aria-label="姓名" placeholder="请输入姓名" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">手机号</text>
          <input v-model="basicForm.mobile" class="resume-edit-page__input" type="number" maxlength="11" aria-label="手机号" placeholder="请输入手机号" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">性别</text>
          <input v-model="basicForm.gender" class="resume-edit-page__input" aria-label="性别" placeholder="如：男 / 女" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">工作年限</text>
          <input v-model="basicForm.workYears" class="resume-edit-page__input" aria-label="工作年限" placeholder="如：3年" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">最高学历</text>
          <input v-model="basicForm.highestEducation" class="resume-edit-page__input" aria-label="最高学历" placeholder="如：本科" />
        </label>
      </view>

      <view v-else-if="section === 'expectation'" class="resume-edit-page__card resume-edit-page__form-card">
        <text class="resume-edit-page__hint">{{ expectationSummary }}</text>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">期望岗位</text>
          <input v-model="expectationForm.title" class="resume-edit-page__input" aria-label="期望岗位" placeholder="请输入期望岗位" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">期望城市</text>
          <input v-model="expectationForm.city" class="resume-edit-page__input" aria-label="期望城市" placeholder="请输入期望城市" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">薪资期望</text>
          <input v-model="expectationForm.salaryExpectation" class="resume-edit-page__input" aria-label="期望薪资" placeholder="如：6k-8k" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">行业方向</text>
          <input v-model="expectationForm.industry" class="resume-edit-page__input" aria-label="行业方向" placeholder="请输入行业方向" />
        </label>
      </view>

      <view v-else-if="section === 'advantage'" class="resume-edit-page__card resume-edit-page__form-card">
        <textarea v-model="advantageForm.value" class="resume-edit-page__textarea" aria-label="个人优势" placeholder="请输入个人优势、技能亮点或项目成绩" auto-height />
      </view>

      <view v-else-if="section === 'skills'" class="resume-edit-page__card resume-edit-page__form-card">
        <textarea v-model="skillsForm.value" class="resume-edit-page__textarea" aria-label="技能" placeholder="每行一个技能，也可以用逗号分隔" auto-height />
        <view v-if="skillTags.length" class="resume-edit-page__tags">
          <text v-for="skill in skillTags" :key="skill" class="resume-edit-page__tag">{{ skill }}</text>
        </view>
      </view>

      <template v-else-if="section === 'work'">
        <view v-if="experienceMode === 'list'" class="resume-edit-page__card resume-edit-page__list-card">
          <view v-for="(item, index) in workItems" :key="item.id" class="resume-edit-page__experience-item">
            <view class="resume-edit-page__experience-copy" role="button" aria-label="编辑工作经历" @tap="startEditExperience('work', index)">
              <text class="resume-edit-page__experience-title">{{ item.organization }}</text>
              <text class="resume-edit-page__hint">{{ item.title }}</text>
              <text class="resume-edit-page__body">{{ item.summary }}</text>
            </view>
            <view class="resume-edit-page__experience-actions">
              <button class="resume-edit-page__mini-button" aria-label="编辑工作经历" @tap="startEditExperience('work', index)">编辑</button>
              <button class="resume-edit-page__mini-button is-danger" aria-label="删除工作经历" @tap="handleDeleteExperience('work', index)">删除</button>
            </view>
          </view>
          <text v-if="!workItems.length" class="resume-edit-page__hint">先新增一段工作经历，保存后会同步回简历首页和投递校验。</text>
        </view>
        <view v-else class="resume-edit-page__card resume-edit-page__form-card">
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">公司名称</text>
            <input v-model="workDraft.company" class="resume-edit-page__input" aria-label="公司名称" placeholder="请输入公司名称" />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">职位名称</text>
            <input v-model="workDraft.title" class="resume-edit-page__input" aria-label="职位名称" placeholder="请输入职位名称" />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">工作内容</text>
            <textarea v-model="workDraft.description" class="resume-edit-page__textarea resume-edit-page__textarea--compact" aria-label="工作内容" placeholder="请输入工作内容" auto-height />
          </label>
        </view>
      </template>

      <template v-else-if="section === 'education'">
        <view v-if="experienceMode === 'list'" class="resume-edit-page__card resume-edit-page__list-card">
          <view v-for="(item, index) in educationItems" :key="item.id" class="resume-edit-page__experience-item">
            <view class="resume-edit-page__experience-copy" role="button" aria-label="编辑教育经历" @tap="startEditExperience('education', index)">
              <text class="resume-edit-page__experience-title">{{ item.organization }}</text>
              <text class="resume-edit-page__hint">{{ item.title }}</text>
              <text class="resume-edit-page__body">{{ item.summary }}</text>
            </view>
            <view class="resume-edit-page__experience-actions">
              <button class="resume-edit-page__mini-button" aria-label="编辑教育经历" @tap="startEditExperience('education', index)">编辑</button>
              <button class="resume-edit-page__mini-button is-danger" aria-label="删除教育经历" @tap="handleDeleteExperience('education', index)">删除</button>
            </view>
          </view>
          <text v-if="!educationItems.length" class="resume-edit-page__hint">先新增一段教育经历，保存后会同步回简历首页和投递校验。</text>
        </view>
        <view v-else class="resume-edit-page__card resume-edit-page__form-card">
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">学校名称</text>
            <input v-model="educationDraft.school" class="resume-edit-page__input" aria-label="学校名称" placeholder="请输入学校名称" />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">学历</text>
            <input v-model="educationDraft.degree" class="resume-edit-page__input" aria-label="学历" placeholder="请输入学历" />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">专业</text>
            <input v-model="educationDraft.major" class="resume-edit-page__input" aria-label="专业" placeholder="请输入专业" />
          </label>
        </view>
      </template>

      <view v-else-if="section === 'attachment'" class="resume-edit-page__card resume-edit-page__form-card">
        <text class="resume-edit-page__body">先选择附件简历文件；上传成功后会同步回简历首页和投递校验。</text>
        <view class="resume-edit-page__attachment-box">
          <text class="resume-edit-page__experience-title">{{ attachmentDraft?.name || '未选择附件简历' }}</text>
          <text class="resume-edit-page__hint">{{ attachmentDraft?.sizeText || '支持 pdf / doc / docx，大小不超过 10MB' }}</text>
          <text v-if="attachmentDraft" class="resume-edit-page__body">{{ attachmentDraft.statusText }}</text>
        </view>
      </view>
    </template>

    <BottomActionBar
      aria-label="简历编辑操作"
      :primary-text="saveButtonText"
      :primary-disabled="saving"
      :secondary-text="secondaryButtonText"
      :secondary-disabled="saving"
      @primary="handleSave"
      @secondary="handleCancelExperienceEdit"
    />
  </view>
</template>

<style scoped lang="scss">
.resume-edit-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 0 var(--ny-page-padding-x) calc(144rpx + env(safe-area-inset-bottom));
}

.resume-edit-page__card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
  padding: 32rpx;
}

.resume-edit-page__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.resume-edit-page__summary,
.resume-edit-page__body,
.resume-edit-page__hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-edit-page__form-card,
.resume-edit-page__list-card {
  gap: 28rpx;
}

.resume-edit-page__field,
.resume-edit-page__experience-copy {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.resume-edit-page__label {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-edit-page__input,
.resume-edit-page__textarea {
  width: 100%;
  box-sizing: border-box;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-primary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 24rpx;
}

.resume-edit-page__textarea {
  min-height: 240rpx;
}

.resume-edit-page__textarea--compact {
  min-height: 180rpx;
}

.resume-edit-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.resume-edit-page__tag,
.resume-edit-page__mini-button {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 10rpx 18rpx;
}

.resume-edit-page__experience-item {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding-bottom: 24rpx;
}

.resume-edit-page__experience-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.resume-edit-page__experience-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 700;
  line-height: var(--ny-font-body-line);
}

.resume-edit-page__experience-actions {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  flex-shrink: 0;
}

.resume-edit-page__mini-button {
  margin: 0;
  border: 0;
}

.resume-edit-page__mini-button::after {
  border: 0;
}

.resume-edit-page__mini-button.is-danger {
  color: var(--ny-color-error);
}

.resume-edit-page__attachment-box {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  padding: 24rpx;
}
</style>
