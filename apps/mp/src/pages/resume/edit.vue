<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { resumeEducationOptions, resumeGenderOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import type {
  ResumeEducation,
  ResumeGender,
  ResumeWorkYears,
  SaveResumeEducationExperienceDto,
  SaveResumeWorkExperienceDto,
} from '@nuanyi/shared-kernel';
import BottomActionBar from '@/components/BottomActionBar.vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { useLargeText } from '@/composables/useLargeText';
import { readMiniappSessionMobile } from '@/adapters/miniapp-session';
import { validateMiniappAvatarImage } from '@/adapters/miniapp-image-upload-format';
import { loadCurrentResume, saveCurrentResume } from '@/adapters/resume-adapter';
import { commitMiniappProfileAvatarUpload, loadMiniappProfileAvatarImage, prepareMiniappProfileAvatarUpload, uploadMiniappProfileAvatar } from '@/adapters/miniapp-profile-avatar-api';
import type { ResumeCenterViewModel } from '@/types/models';
import type {
  ResumeBasicInfoDto,
  ResumeExperienceSummaryDto,
  SaveMiniappResumeRequestDto
} from '@/adapters/miniapp-resume-mapper';
import { createResumeExperienceEditor, requiresEducationMajor } from './edit-experience';
import { validateMainlandMobile, validateWechat } from './contact-validation';
import { buildWorkEndYearOptions, workEndMonthOptions } from './work-experience-period';
import {
  loadResumeAttachments,
  openResumeAttachment,
  removeResumeAttachment,
  createFailedAttachmentDraft,
  selectResumeAttachment,
  toAttachmentDraft,
  type AttachmentDraft,
  uploadResumeAttachment,
} from './edit-attachment';
import {
  getResumeEditPageTitle,
  normalizeResumeEditAction,
  normalizeResumeEditSection,
  type ResumeEditAction,
  type ResumeEditSection
} from './edit-view';

const section = ref<ResumeEditSection>('basic');
const { largeTextEnabled } = useLargeText();
const action = ref<ResumeEditAction>('edit');
const requestedIndex = ref(-1);
const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(false);
const saving = ref(false);
const saveSucceeded = ref(false);
const attachmentDraft = ref<AttachmentDraft | undefined>();
const attachmentItems = ref<Array<{ attachmentId: string; fileName: string; fileSizeText: string; uploadedAt: string }>>([]);
const attachmentLoading = ref(false);
const attachmentError = ref('');
const attachmentProgress = ref(0);
const avatarImageUrl = ref<string>();
const {
  experienceMode,
  editingIndex,
  workDraft,
  educationDraft,
  resetExperienceEditor,
  startAddExperience,
  startEditExperience,
  cancelExperienceEdit,
  applyWorkDraft: applyWorkDraftToList,
  applyEducationDraft: applyEducationDraftToList,
  validateWorkDraft: validateWorkDraftInput,
  validateEducationDraft: validateEducationDraftInput,
} = createResumeExperienceEditor();

const basicForm = reactive<{
  name: string;
  mobile: string;
  wechat: string;
  gender: ResumeGender | '';
  birthMonth: string;
  workYears: ResumeWorkYears | '';
  highestEducation: ResumeEducation | '';
}>({
  name: '',
  mobile: '',
  wechat: '',
  gender: '',
  birthMonth: '',
  workYears: '',
  highestEducation: ''
});
const basicFormErrors = reactive({
  mobile: '',
  wechat: ''
});

const genderOptions = [...resumeGenderOptions] as ResumeGender[];
const workYearsOptions = [...resumeWorkYearsOptions] as ResumeWorkYears[];
const educationOptions = [...resumeEducationOptions] as ResumeEducation[];
const workEndYearOptions = buildWorkEndYearOptions();
const workEndPickerYearIndex = ref(0);
const workEndPickerMonthIndex = ref(0);
const workEndPickerIsCurrent = ref(false);
const workEndPickerRange = computed(() => [workEndYearOptions, workEndPickerIsCurrent.value ? [''] : workEndMonthOptions]);
const defaultBirthMonth = '1988-08';

const advantageForm = reactive({
  value: ''
});

const skillsForm = reactive({
  value: ''
});

const pageTitle = computed(() => getResumeEditPageTitle(section.value, action.value));

const workItems = computed(() => resume.value?.workExperiences ?? []);
const educationItems = computed(() => resume.value?.educationExperiences ?? []);
const skillTags = computed(() => parseMultilineList(skillsForm.value));
const saveButtonText = computed(() => {
  if ((section.value === 'work' || section.value === 'education') && experienceMode.value === 'list') {
    return section.value === 'work' ? '新增工作经历' : '新增教育经历';
  }

  if (section.value === 'attachment') {
    return '上传附件';
  }

  if (saveSucceeded.value) {
    return '继续完善当前分段';
  }

  return saving.value ? '保存中...' : '保存并返回';
});
const secondaryButtonText = computed(() => {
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

  avatarImageUrl.value = undefined;
  if (currentResume?.avatar) {
    void loadMiniappProfileAvatarImage(currentResume.avatar).then((nextAvatarUrl) => {
      avatarImageUrl.value = nextAvatarUrl;
    });
  }
}

onLoad((query) => {
  section.value = normalizeResumeEditSection(query?.section);
  action.value = normalizeResumeEditAction(query?.action);
  const parsedIndex = Number(query?.index);
  requestedIndex.value = Number.isInteger(parsedIndex) && parsedIndex >= 0 ? parsedIndex : -1;
  uni.setNavigationBarTitle({ title: pageTitle.value });
  void loadResume();
  if (section.value === 'attachment') void loadAttachments();
});

function hydrateForms(currentResume: ResumeCenterViewModel | undefined) {
  saveSucceeded.value = false;
  basicForm.name = normalizeText(currentResume?.basicInfo.name, '姓名待补充');
  basicForm.mobile = currentResume?.basicInfo.mobile ?? readMiniappSessionMobile() ?? '';
  basicForm.wechat = currentResume?.basicInfo.wechat ?? '';
  basicForm.gender = normalizeOption(currentResume?.basicInfo.genderText, genderOptions);
  basicForm.birthMonth = currentResume?.basicInfo.birthMonth ?? '';
  basicForm.workYears = normalizeOption(currentResume?.basicInfo.workYears, workYearsOptions);
  basicForm.highestEducation = normalizeOption(currentResume?.basicInfo.highestEducation, educationOptions);

  advantageForm.value = normalizeAdvantage(currentResume?.personalAdvantage);
  skillsForm.value = (currentResume?.skills ?? []).join('\n');
  attachmentDraft.value = currentResume?.latestAttachment ? toAttachmentDraft(currentResume.latestAttachment) : undefined;
  resetExperienceEditor('work');
  resetExperienceEditor('education');

  if (section.value === 'work' || section.value === 'education') {
    if (action.value === 'add') {
      startAddExperience(section.value);
    } else if (requestedIndex.value >= 0 && ((section.value === 'work' && requestedIndex.value < workItems.value.length) || (section.value === 'education' && requestedIndex.value < educationItems.value.length))) {
      startEditExperience(section.value, requestedIndex.value, currentResume);
    } else {
      experienceMode.value = 'list';
      editingIndex.value = -1;
    }
  }
}

function normalizeText(value: string | undefined, placeholder: string) {
  return value === placeholder ? '' : value ?? '';
}

function normalizeOption<T extends string>(value: string | undefined, options: readonly T[]): T | '' {
  return value && options.includes(value as T) ? value as T : '';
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

function pickerIndex(options: string[], value: string) {
  const index = options.indexOf(value);
  return index >= 0 ? index : 0;
}

function setGender(event: { detail: { value: number } }) {
  basicForm.gender = genderOptions[event.detail.value] ?? genderOptions[genderOptions.length - 1];
}

function setWorkYears(event: { detail: { value: number } }) {
  basicForm.workYears = workYearsOptions[event.detail.value] ?? workYearsOptions[0];
}

function setHighestEducation(event: { detail: { value: number } }) {
  basicForm.highestEducation = educationOptions[event.detail.value] ?? educationOptions[0];
}

function setEducationDegree(event: { detail: { value: number } }) {
  educationDraft.degree = educationOptions[event.detail.value] ?? educationOptions[0];
}

function shouldShowEducationMajor() {
  return requiresEducationMajor(educationDraft.degree);
}

function openWorkEndTimePicker() {
  workEndPickerIsCurrent.value = workDraft.isCurrent;
  workEndPickerYearIndex.value = workDraft.isCurrent ? 0 : Math.max(workEndYearOptions.indexOf(workDraft.endMonth.slice(0, 4)), 1);
  workEndPickerMonthIndex.value = Math.max(workEndMonthOptions.indexOf(workDraft.endMonth.slice(5)), 0);
}

function updateWorkEndTimeColumn(event: { detail: { column: number; value: number } }) {
  if (event.detail.column === 0) {
    workEndPickerYearIndex.value = event.detail.value;
    workEndPickerIsCurrent.value = workEndYearOptions[event.detail.value] === '至今';
    return;
  }
  workEndPickerMonthIndex.value = event.detail.value;
}

function setWorkEndTime(event: { detail: { value: [number, number] } }) {
  const [yearIndex, monthIndex] = event.detail.value;
  const year = workEndYearOptions[yearIndex];
  workDraft.isCurrent = year === '至今';
  workDraft.endMonth = workDraft.isCurrent ? '' : `${year}-${workEndMonthOptions[monthIndex]}`;
}

function setBirthMonth(event: { detail: { value: string } }) {
  basicForm.birthMonth = event.detail.value;
}

function buildBasicInfoPayload(): ResumeBasicInfoDto {
  return {
    name: basicForm.name.trim(),
    mobile: basicForm.mobile.trim(),
    wechat: basicForm.wechat.trim(),
    gender: basicForm.gender || undefined,
    birthMonth: basicForm.birthMonth.trim() || undefined,
    workYears: basicForm.workYears || undefined,
    highestEducation: basicForm.highestEducation || undefined
  };
}

function buildWorkPayload(): SaveResumeWorkExperienceDto[] {
  const base = resume.value?.workExperiences ?? [];
  return base.map((item) => ({
    company: item.organization,
    title: item.title === '工作经历' ? '' : item.title,
    description: item.summary === '工作内容待补充' ? '' : item.summary,
    performance: item.performance,
    startMonth: item.startMonth ?? '',
    endMonth: item.isCurrent ? null : item.endMonth ?? '',
    isCurrent: item.isCurrent ?? false,
  }));
}

function buildEducationPayload(): SaveResumeEducationExperienceDto[] {
  const base = resume.value?.educationExperiences ?? [];
  return base.map((item) => {
    const degree = getEducationDegree(item.title);
    const common = {
      school: item.organization,
      startMonth: item.startMonth ?? '',
      endMonth: item.endMonth ?? '',
    };
    if (degree === '高中') {
      return { ...common, degree };
    }
    return {
      ...common,
      degree,
      major: item.summary === '专业待补充' ? '' : item.summary,
    };
  });
}

function getEducationDegree(value: string): ResumeEducation {
  const degree = educationOptions.find((option) => option === value);
  if (!degree) {
    throw new Error('教育经历学历不合法');
  }
  return degree;
}

function applyWorkDraft(list: ResumeExperienceSummaryDto['workExperiences']) {
  return applyWorkDraftToList(list);
}

function applyEducationDraft(list: ResumeExperienceSummaryDto['educationExperiences']) {
  return applyEducationDraftToList(list);
}

function validateBasic() {
  if (!basicForm.name.trim()) {
    showError('请先填写姓名');
    return false;
  }
  const mobileValid = validateBasicContactField('mobile');
  const wechatValid = validateBasicContactField('wechat');
  return mobileValid && wechatValid;
}

function validateBasicContactField(field: 'mobile' | 'wechat') {
  const message = field === 'mobile'
    ? validateMainlandMobile(basicForm.mobile)
    : validateWechat(basicForm.wechat);
  basicFormErrors[field] = message;
  return !message;
}

function handleBasicContactInput(field: 'mobile' | 'wechat') {
  if (basicFormErrors[field]) {
    validateBasicContactField(field);
  }
}

function validateSkills() {
  if (!skillTags.value.length) {
    showError('请至少填写一项技能');
    return false;
  }
  return true;
}

function verifyWorkDraft() {
  const message = validateWorkDraftInput();
  if (message) {
    showError(message);
    return false;
  }
  if (!workDraft.description.trim()) {
    showError('请先填写工作内容');
    return false;
  }
  if (!workDraft.startMonth) {
    showError('请选择入职时间');
    return false;
  }
  if (!workDraft.isCurrent && !workDraft.endMonth) {
    showError('请选择离职时间或选择至今');
    return false;
  }
  if (!workDraft.isCurrent && workDraft.endMonth < workDraft.startMonth) {
    showError('离职时间不能早于入职时间');
    return false;
  }
  return true;
}

function verifyEducationDraft() {
  const message = validateEducationDraftInput();
  if (message) {
    showError(message);
    return false;
  }
  if (shouldShowEducationMajor() && !educationDraft.major.trim()) {
    showError('请先填写专业');
    return false;
  }
  if (!educationDraft.startMonth || !educationDraft.endMonth) {
    showError('请选择入学和毕业时间');
    return false;
  }
  if (educationDraft.endMonth < educationDraft.startMonth) {
    showError('毕业时间不能早于入学时间');
    return false;
  }
  return true;
}

function showError(title: string) {
  uni.showToast({ title, icon: 'none' });
}

function getAvatarUploadFailureMessage(stage: string, error: unknown) {
  return `${stage}：${error instanceof Error ? error.message : '请重试'}`;
}

function chooseAvatar() {
  return new Promise<{ filePath: string; fileName: string; mimeType: 'image/jpeg' | 'image/png'; fileSize: number } | undefined>((resolve, reject) => uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: ({ tempFilePaths }) => {
      const filePath = tempFilePaths[0];
      uni.getFileInfo({
        filePath,
        success: ({ size }) => {
          try {
            const fileName = filePath.split('/').pop() ?? 'avatar.jpg';
            resolve({ filePath, fileName, mimeType: validateMiniappAvatarImage(fileName, size), fileSize: size });
          } catch (error) {
            reject(error);
          }
        },
        fail: reject,
      });
    },
    fail: reject,
  }));
}

async function handleUploadAvatar() {
  let selected: Awaited<ReturnType<typeof chooseAvatar>>;
  try {
    selected = await chooseAvatar();
    if (!selected) return;
  } catch (error) {
    showError(getAvatarUploadFailureMessage('头像选择失败', error));
    return;
  }

  let prepared: Awaited<ReturnType<typeof prepareMiniappProfileAvatarUpload>>;
  try {
    prepared = await prepareMiniappProfileAvatarUpload(selected);
  } catch (error) {
    showError(getAvatarUploadFailureMessage('头像上传准备失败', error));
    return;
  }

  try {
    await uploadMiniappProfileAvatar(prepared, selected.filePath);
  } catch (error) {
    showError(getAvatarUploadFailureMessage('头像二进制上传失败', error));
    return;
  }

  let avatar: Awaited<ReturnType<typeof commitMiniappProfileAvatarUpload>>;
  try {
    avatar = await commitMiniappProfileAvatarUpload({ ...selected, fileId: prepared.fileId, uploadToken: prepared.uploadToken });
  } catch (error) {
    showError(getAvatarUploadFailureMessage('头像登记失败', error));
    return;
  }

  avatarImageUrl.value = selected.filePath;
  if (resume.value) {
    resume.value = { ...resume.value, avatar };
  }
  uni.$emit('profile-overview-changed');
  uni.showToast({ title: '头像上传成功', icon: 'none' });
  void loadMiniappProfileAvatarImage(avatar).then((nextAvatarUrl) => {
    if (nextAvatarUrl) {
      avatarImageUrl.value = nextAvatarUrl;
    }
  });
}

async function submitSave(payload: SaveMiniappResumeRequestDto, successText = '已保存', reloadAfterSave = true) {
  if (saving.value) {
    return false;
  }

  saving.value = true;
  try {
    await saveCurrentResume(payload);
    saveSucceeded.value = true;
    uni.$emit('profile-overview-changed');
    uni.showToast({ title: successText, icon: 'none' });
    if (reloadAfterSave) {
      await loadResume();
    }
    return true;
  } catch (error) {
    console.error(error);
    showError('保存失败，请稍后重试');
    return false;
  } finally {
    saving.value = false;
  }
}

async function submitAndReturn(payload: SaveMiniappResumeRequestDto, successText: string) {
  if (await submitSave(payload, successText, false)) {
    uni.navigateBack();
  }
}

async function handleSave() {
  if (section.value === 'work' || section.value === 'education') {
    if (experienceMode.value === 'list') {
      startAddExperience(section.value);
      return;
    }

    if (section.value === 'work') {
      if (!verifyWorkDraft()) {
        return;
      }
      const workExperiences = buildWorkPayload();
      applyWorkDraft(workExperiences);
      await submitAndReturn({ workExperiences }, editingIndex.value >= 0 ? '工作经历已更新' : '工作经历已添加');
      return;
    }

    if (!verifyEducationDraft()) {
      return;
    }
    const educationExperiences = buildEducationPayload();
    applyEducationDraft(educationExperiences);
    await submitAndReturn({ educationExperiences }, editingIndex.value >= 0 ? '教育经历已更新' : '教育经历已添加');
    return;
  }

  if (section.value === 'basic') {
    if (!validateBasic()) {
      return;
    }
    await submitAndReturn({ basicInfo: buildBasicInfoPayload() }, '基础信息已保存');
    return;
  }

  if (section.value === 'advantage') {
    await submitAndReturn({ personalAdvantage: advantageForm.value.trim() }, '个人优势已保存');
    return;
  }

  if (section.value === 'skills') {
    if (!validateSkills()) {
      return;
    }
    await submitAndReturn({ skills: skillTags.value }, '技能已保存');
    return;
  }

  if (section.value === 'attachment') {
    await handleSelectAttachment();
  }
}

function handleCancelExperienceEdit() {
  if (saveSucceeded.value) {
    uni.navigateBack();
    return;
  }
  if (section.value !== 'work' && section.value !== 'education') {
    return;
  }
  cancelExperienceEdit(section.value);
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
function attachmentErrorMessage(error: unknown, fallback: string) { return error instanceof Error && error.message ? error.message : fallback; }
async function loadAttachments() { attachmentLoading.value = true; attachmentError.value = ''; try { attachmentItems.value = await loadResumeAttachments(); return true; } catch (error) { attachmentItems.value = []; attachmentError.value = attachmentErrorMessage(error, '附件列表加载失败，请稍后重试'); return false; } finally { attachmentLoading.value = false; } }
function retryLoadAttachments() { void loadAttachments(); }

async function handleSelectAttachment() {
  let selected;
  try {
    selected = await selectResumeAttachment();
  } catch (error) {
    showError(error instanceof Error ? error.message : '附件选择失败，请稍后重试');
    return;
  }
  if (!selected) {
    return;
  }

  saving.value = true;
  attachmentError.value = ''; attachmentProgress.value = 0;
  try {
    const attachment = await uploadResumeAttachment(selected.file, selected.fileType, (progress) => attachmentProgress.value = progress);
    if (!await loadAttachments()) return;
    saveSucceeded.value = true;
    attachmentDraft.value = toAttachmentDraft(attachment);
    uni.showToast({ title: '附件信息已上传', icon: 'none' });
    await loadResume();
  } catch (error) {
    console.error(error);
    attachmentDraft.value = createFailedAttachmentDraft(selected.file);
    showError('附件上传失败，请重试');
  } finally {
    saving.value = false;
  }
}
async function handleDeleteAttachment(id: string) { saving.value = true; attachmentError.value = ''; try { await removeResumeAttachment(id); await loadAttachments(); } catch (error) { attachmentError.value = attachmentErrorMessage(error, '附件删除失败，请重试'); } finally { saving.value = false; } }
async function handleOpenAttachment(id: string) { saving.value = true; attachmentError.value = ''; try { await openResumeAttachment(id); } catch (error) { attachmentError.value = attachmentErrorMessage(error, '附件打开失败，请重试'); } finally { saving.value = false; } }
</script>

<template>
  <view class="ny-page resume-edit-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在加载简历信息', description: '正在读取你的简历内容。' }" />

    <template v-else>
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__title">{{ pageTitle }}</text>
      </view>

      <view v-if="section === 'basic'" class="resume-edit-page__card resume-edit-page__form-card">
        <view class="resume-edit-page__avatar-card">
          <text class="resume-edit-page__label">头像</text>
          <view class="resume-edit-page__avatar-row">
            <EntityAvatar kind="user" :name="basicForm.name || '用户'" :image-url="avatarImageUrl" shape="circle" size="large" />
            <button class="resume-edit-page__mini-button" @tap="handleUploadAvatar">上传</button>
          </view>
        </view>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">姓名</text>
          <input v-model="basicForm.name" class="resume-edit-page__input" aria-label="姓名" placeholder="请输入姓名" />
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">手机号</text>
          <input
            v-model="basicForm.mobile"
            class="resume-edit-page__input"
            :class="{ 'is-error': basicFormErrors.mobile }"
            type="number"
            maxlength="11"
            aria-label="手机号"
            :aria-invalid="Boolean(basicFormErrors.mobile)"
            placeholder="请输入手机号"
            @input="handleBasicContactInput('mobile')"
            @blur="validateBasicContactField('mobile')"
          />
          <text v-if="basicFormErrors.mobile" class="resume-edit-page__field-error" role="alert">{{ basicFormErrors.mobile }}</text>
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">微信号</text>
          <input
            v-model="basicForm.wechat"
            class="resume-edit-page__input"
            :class="{ 'is-error': basicFormErrors.wechat }"
            maxlength="20"
            aria-label="微信号"
            :aria-invalid="Boolean(basicFormErrors.wechat)"
            placeholder="请输入微信号"
            @input="handleBasicContactInput('wechat')"
            @blur="validateBasicContactField('wechat')"
          />
          <text v-if="basicFormErrors.wechat" class="resume-edit-page__field-error" role="alert">{{ basicFormErrors.wechat }}</text>
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">性别</text>
          <picker mode="selector" :range="genderOptions" :value="pickerIndex(genderOptions, basicForm.gender)" @change="setGender">
            <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="性别">{{ basicForm.gender || '请选择性别' }}</view>
          </picker>
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">出生年月</text>
          <picker mode="date" fields="month" :value="basicForm.birthMonth || defaultBirthMonth" @change="setBirthMonth">
            <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="出生年月">{{ basicForm.birthMonth || '请选择出生年月' }}</view>
          </picker>
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">工作经验</text>
          <picker mode="selector" :range="workYearsOptions" :value="pickerIndex(workYearsOptions, basicForm.workYears)" @change="setWorkYears">
            <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="工作经验">{{ basicForm.workYears || '请选择工作经验' }}</view>
          </picker>
        </label>
        <label class="resume-edit-page__field">
          <text class="resume-edit-page__label">最高学历</text>
          <picker mode="selector" :range="educationOptions" :value="pickerIndex(educationOptions, basicForm.highestEducation)" @change="setHighestEducation">
            <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="最高学历">{{ basicForm.highestEducation || '请选择最高学历' }}</view>
          </picker>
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
            <view class="resume-edit-page__experience-copy" role="button" aria-label="编辑工作经历" @tap="startEditExperience('work', index, resume)">
              <text class="resume-edit-page__experience-title">{{ item.organization }}</text>
              <text class="resume-edit-page__hint">{{ item.title }}</text>
              <text class="resume-edit-page__body">{{ item.summary }}</text>
            </view>
            <view class="resume-edit-page__experience-actions">
              <button class="resume-edit-page__mini-button" aria-label="编辑工作经历" @tap="startEditExperience('work', index, resume)">编辑</button>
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
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">工作业绩（选填）</text>
            <textarea v-model="workDraft.performance" class="resume-edit-page__textarea resume-edit-page__textarea--compact" aria-label="工作业绩" placeholder="请输入工作业绩（选填）" auto-height />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">入职时间</text>
            <picker mode="date" fields="month" :value="workDraft.startMonth" @change="workDraft.startMonth = $event.detail.value">
              <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="入职时间">{{ workDraft.startMonth || '请选择入职时间' }}</view>
            </picker>
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">离职时间</text>
            <picker mode="multiSelector" :range="workEndPickerRange" :value="[workEndPickerYearIndex, workEndPickerMonthIndex]" @columnchange="updateWorkEndTimeColumn" @change="setWorkEndTime">
              <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="离职时间" @tap="openWorkEndTimePicker">{{ workDraft.isCurrent ? '至今' : (workDraft.endMonth || '请选择离职时间') }}</view>
            </picker>
          </label>
        </view>
      </template>

      <template v-else-if="section === 'education'">
        <view v-if="experienceMode === 'list'" class="resume-edit-page__card resume-edit-page__list-card">
          <view v-for="(item, index) in educationItems" :key="item.id" class="resume-edit-page__experience-item">
            <view class="resume-edit-page__experience-copy" role="button" aria-label="编辑教育经历" @tap="startEditExperience('education', index, resume)">
              <text class="resume-edit-page__experience-title">{{ item.organization }}</text>
              <text class="resume-edit-page__hint">{{ item.title }}</text>
              <text class="resume-edit-page__body">{{ item.summary }}</text>
            </view>
            <view class="resume-edit-page__experience-actions">
              <button class="resume-edit-page__mini-button" aria-label="编辑教育经历" @tap="startEditExperience('education', index, resume)">编辑</button>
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
            <picker mode="selector" :range="educationOptions" :value="pickerIndex(educationOptions, educationDraft.degree)" @change="setEducationDegree">
              <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="学历">{{ educationDraft.degree || '请选择学历' }}</view>
            </picker>
          </label>
          <label v-if="shouldShowEducationMajor()" class="resume-edit-page__field">
            <text class="resume-edit-page__label">专业</text>
            <input v-model="educationDraft.major" class="resume-edit-page__input" aria-label="专业" placeholder="请输入专业" />
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">入学时间</text>
            <picker mode="date" fields="month" :value="educationDraft.startMonth" @change="educationDraft.startMonth = $event.detail.value">
              <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="入学时间">{{ educationDraft.startMonth || '请选择入学时间' }}</view>
            </picker>
          </label>
          <label class="resume-edit-page__field">
            <text class="resume-edit-page__label">毕业时间</text>
            <picker mode="date" fields="month" :value="educationDraft.endMonth" @change="educationDraft.endMonth = $event.detail.value">
              <view class="resume-edit-page__input resume-edit-page__picker-value" role="button" aria-label="毕业时间">{{ educationDraft.endMonth || '请选择毕业时间' }}</view>
            </picker>
          </label>
        </view>
      </template>

      <view v-else-if="section === 'attachment'" class="resume-edit-page__card resume-edit-page__form-card">
        <text class="resume-edit-page__hint">支持 PDF、DOC、DOCX，大小不超过 10MB</text>
        <view v-if="attachmentLoading" class="resume-edit-page__attachment-box" role="status"><text>正在读取附件简历。</text></view>
        <view v-else-if="attachmentError" class="resume-edit-page__attachment-box" role="alert"><text>{{ attachmentError }}</text><button class="resume-edit-page__mini-button" aria-label="重试加载附件简历" @tap="retryLoadAttachments">重试</button></view>
        <view v-else v-for="attachment in attachmentItems" :key="attachment.attachmentId" class="resume-edit-page__attachment-box" role="listitem">
          <text class="resume-edit-page__experience-title">{{ attachment.fileName }}</text>
          <text class="resume-edit-page__hint">{{ attachment.fileSizeText }} · {{ attachment.uploadedAt }}</text>
          <view class="resume-edit-page__attachment-actions">
            <button class="resume-edit-page__mini-button" :aria-label="`查看附件 ${attachment.fileName}`" @tap="handleOpenAttachment(attachment.attachmentId)">查看</button>
            <button class="resume-edit-page__mini-button is-danger" :aria-label="`删除附件 ${attachment.fileName}`" @tap="handleDeleteAttachment(attachment.attachmentId)">删除</button>
          </view>
        </view>
        <view v-if="!attachmentLoading && !attachmentError && !attachmentItems.length" class="resume-edit-page__attachment-box">
          <text class="resume-edit-page__experience-title">{{ attachmentDraft?.name || '未选择附件简历' }}</text>
          <text class="resume-edit-page__hint">{{ attachmentDraft?.sizeText || '支持 pdf / doc / docx，大小不超过 10MB' }}</text>
          <text v-if="attachmentDraft" class="resume-edit-page__body">{{ attachmentDraft.statusText }}</text>
        </view>
        <text v-if="saving && attachmentProgress" class="resume-edit-page__hint" role="status">正在上传：{{ attachmentProgress }}%</text>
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

.resume-edit-page__avatar-card,
.resume-edit-page__avatar-row { display: flex; align-items: center; justify-content: space-between; }
.resume-edit-page__avatar-card { flex-direction: column; align-items: stretch; gap: 12rpx; }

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

.resume-edit-page__input {
  min-height: 88rpx;
  height: 88rpx;
  padding: 0 24rpx;
  line-height: 40rpx;
}

.resume-edit-page__input.is-error {
  border: 2rpx solid var(--ny-color-error);
}

.resume-edit-page__field-error {
  color: var(--ny-color-error);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-edit-page__picker-value {
  display: flex;
  align-items: center;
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

.resume-edit-page__attachment-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.resume-edit-page__attachment-actions .resume-edit-page__mini-button {
  flex: 1;
}
</style>
