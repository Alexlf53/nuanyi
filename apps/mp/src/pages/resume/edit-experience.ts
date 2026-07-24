import { reactive, ref } from 'vue';
import { resumeEducationOptions } from '@nuanyi/shared-kernel';
import type { ResumeCenterViewModel } from '@/types/models';
import type { ResumeExperienceSummaryDto } from '@/adapters/miniapp-resume-mapper';

export type ExperienceMode = 'list' | 'edit';
export type ExperienceTarget = 'work' | 'education';

export interface ExperienceDraft {
  company: string;
  title: string;
  description: string;
  school: string;
  degree: string;
  major: string;
}

export function createResumeExperienceEditor() {
  const experienceMode = ref<ExperienceMode>('list');
  const editingIndex = ref(-1);
  const workDraft = reactive<ExperienceDraft>({
    company: '',
    title: '',
    description: '',
    school: '',
    degree: '',
    major: '',
  });
  const educationDraft = reactive<ExperienceDraft>({
    company: '',
    title: '',
    description: '',
    school: '',
    degree: '',
    major: '',
  });

  function resetExperienceEditor(target: ExperienceTarget) {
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
      return;
    }

    const current = resume?.educationExperiences[index];
    educationDraft.school = current?.organization ?? '';
    const degree = current?.title === '教育经历' ? '' : (current?.title ?? '');
    educationDraft.degree = resumeEducationOptions.includes(degree as typeof resumeEducationOptions[number]) ? degree : '';
    educationDraft.major = current?.summary === '专业待补充' ? '' : (current?.summary ?? '');
  }

  function cancelExperienceEdit(target: ExperienceTarget) {
    experienceMode.value = 'list';
    editingIndex.value = -1;
    resetExperienceEditor(target);
  }

  function applyWorkDraft(list: ResumeExperienceSummaryDto['workExperiences']) {
    const nextItem = {
      company: workDraft.company.trim(),
      title: workDraft.title.trim() || undefined,
      description: workDraft.description.trim() || undefined,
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
      major: educationDraft.major.trim() || undefined,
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
    if (!educationDraft.degree.trim()) {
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
