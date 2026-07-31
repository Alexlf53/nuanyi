import { reactive, ref } from 'vue';
import { resumeEducationOptions } from '@nuanyi/shared-kernel';
import type { ResumeEducation } from '@nuanyi/shared-kernel';
import type { ResumeCenterViewModel } from '@/types/models';
import type { ResumeExperienceSummaryDto } from '@/adapters/miniapp-resume-mapper';

export type ExperienceMode = 'list' | 'edit';
export type ExperienceTarget = 'work' | 'education';

export interface ExperienceDraft {
  company: string;
  title: string;
  description: string;
  achievement: string;
  performance: string;
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
  school: string;
  degree: string;
  major: string;
}

const educationDegreesWithMajor = new Set(['大专', '本科', '硕士', '博士']);

export function requiresEducationMajor(degree: string) {
  return educationDegreesWithMajor.has(degree);
}

export function createResumeExperienceEditor() {
  const experienceMode = ref<ExperienceMode>('list');
  const editingIndex = ref(-1);
  const workDraft = reactive<ExperienceDraft>({
    company: '',
    title: '',
    description: '',
    achievement: '',
    performance: '',
    startMonth: '',
    endMonth: '',
    isCurrent: false,
    school: '',
    degree: '',
    major: '',
  });
  const educationDraft = reactive<ExperienceDraft>({
    company: '',
    title: '',
    description: '',
    achievement: '',
    performance: '',
    startMonth: '',
    endMonth: '',
    isCurrent: false,
    school: '',
    degree: '',
    major: '',
  });

  function resetExperienceEditor(target: ExperienceTarget) {
    if (target === 'work') {
      workDraft.company = '';
      workDraft.title = '';
      workDraft.description = '';
      workDraft.achievement = '';
      workDraft.performance = '';
      workDraft.startMonth = '';
      workDraft.endMonth = '';
      workDraft.isCurrent = false;
      return;
    }

    educationDraft.school = '';
    educationDraft.degree = '';
    educationDraft.major = '';
    educationDraft.startMonth = '';
    educationDraft.endMonth = '';
  }

  function startAddExperience(target: ExperienceTarget) {
    experienceMode.value = 'edit';
    editingIndex.value = -1;
    resetExperienceEditor(target);
  }

  function startEditExperience(target: ExperienceTarget, index: number, resume: ResumeCenterViewModel | undefined) {
    experienceMode.value = 'edit';
    editingIndex.value = index;

    if (target === 'work') {
      const current = resume?.workExperiences[index];
      workDraft.company = current?.organization ?? '';
      workDraft.title = current?.title === '工作经历' ? '' : (current?.title ?? '');
      workDraft.description = current?.summary === '工作内容待补充' ? '' : (current?.summary ?? '');
      workDraft.achievement = current?.achievement ?? '';
      workDraft.performance = current?.performance ?? '';
      workDraft.startMonth = current?.startMonth ?? '';
      workDraft.endMonth = current?.endMonth ?? '';
      workDraft.isCurrent = current?.isCurrent ?? false;
      return;
    }

    const current = resume?.educationExperiences[index];
    educationDraft.school = current?.organization ?? '';
    const degree = current?.title === '教育经历' ? '' : (current?.title ?? '');
    educationDraft.degree = resumeEducationOptions.includes(degree as typeof resumeEducationOptions[number]) ? degree : '';
    educationDraft.major = current?.summary === '专业待补充' ? '' : (current?.summary ?? '');
    educationDraft.startMonth = current?.startMonth ?? '';
    educationDraft.endMonth = current?.endMonth ?? '';
  }

  function cancelExperienceEdit(target: ExperienceTarget) {
    experienceMode.value = 'list';
    editingIndex.value = -1;
    resetExperienceEditor(target);
  }

  function applyWorkDraft(list: ResumeExperienceSummaryDto['workExperiences']) {
    const nextItem = {
      company: workDraft.company.trim(),
      title: workDraft.title.trim(),
      description: workDraft.description.trim(),
      achievement: workDraft.achievement.trim() || undefined,
      performance: workDraft.performance.trim() || undefined,
      startMonth: workDraft.startMonth,
      endMonth: workDraft.isCurrent ? null : workDraft.endMonth,
      isCurrent: workDraft.isCurrent,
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
      degree: educationDraft.degree.trim() as ResumeEducation,
      major: educationDraft.major.trim(),
      startMonth: educationDraft.startMonth,
      endMonth: educationDraft.endMonth,
    };
    if (editingIndex.value >= 0) {
      list.splice(editingIndex.value, 1, nextItem);
      return;
    }
    list.unshift(nextItem);
  }

  function validateWorkDraft() {
    if (!workDraft.company.trim()) {
      return '请先填写公司名称';
    }
    if (!workDraft.title.trim()) {
      return '请先填写职位名称';
    }
    return undefined;
  }

  function validateEducationDraft() {
    if (!educationDraft.school.trim()) {
      return '请先填写学校名称';
    }
    if (!resumeEducationOptions.includes(educationDraft.degree as typeof resumeEducationOptions[number])) {
      return '请先填写学历';
    }
    return undefined;
  }

  return {
    experienceMode,
    editingIndex,
    workDraft,
    educationDraft,
    resetExperienceEditor,
    startAddExperience,
    startEditExperience,
    cancelExperienceEdit,
    applyWorkDraft,
    applyEducationDraft,
    validateWorkDraft,
    validateEducationDraft,
  };
}
