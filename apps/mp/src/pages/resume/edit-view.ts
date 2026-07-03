import type { ResumeCenterViewModel } from '@/types/models';

export type ResumeEditSection = 'basic' | 'advantage' | 'work' | 'education' | 'skills';
export type ResumeEditAction = 'edit' | 'add';

export interface ResumeEditRow {
  id: string;
  label: string;
  value: string;
  type?: 'avatar';
  helper?: string;
}

const resumeEditSectionTitles: Record<ResumeEditSection, string> = {
  basic: '个人信息',
  advantage: '个人优势',
  work: '工作经历',
  education: '教育经历',
  skills: '技能'
};

const workRows: ResumeEditRow[] = [
  { id: 'company', label: '公司名称', value: '请输入' },
  { id: 'industry', label: '所在行业', value: '请选择' },
  { id: 'period', label: '在职时间', value: '入职时间 - 至今' },
  { id: 'title', label: '职位名称', value: '请选择' },
  { id: 'content', label: '工作内容', value: '请输入' },
  { id: 'performance', label: '工作业绩', value: '选填 请输入' },
  { id: 'department', label: '所属部门', value: '选填 请输入' }
];

const educationRows: ResumeEditRow[] = [
  { id: 'school', label: '学校名称', value: '请输入' },
  { id: 'degree', label: '学历', value: '请选择' },
  { id: 'major', label: '专业', value: '请输入' },
  { id: 'period', label: '在校时间', value: '请选择' },
  { id: 'experience', label: '在校经历', value: '选填 请输入' }
];

export function normalizeResumeEditSection(value: unknown): ResumeEditSection {
  return value === 'basic' || value === 'advantage' || value === 'work' || value === 'education' || value === 'skills'
    ? value
    : 'basic';
}

export function normalizeResumeEditAction(value: unknown): ResumeEditAction {
  return value === 'add' ? 'add' : 'edit';
}

export function getResumeEditPageTitle(section: ResumeEditSection, action: ResumeEditAction) {
  if (section === 'work') {
    return action === 'add' ? '添加工作经历' : '编辑工作经历';
  }

  if (section === 'education') {
    return action === 'add' ? '添加教育经历' : '编辑教育经历';
  }

  return resumeEditSectionTitles[section];
}

export function getResumeEditProfileName(resume: ResumeCenterViewModel | undefined) {
  return resume?.basicInfo.name ?? '姓名待补充';
}

export function getResumeEditAvatarText(name: string) {
  return name.slice(0, 1) || '用';
}

export function createResumeBasicRows(resume: ResumeCenterViewModel | undefined): ResumeEditRow[] {
  const profileName = getResumeEditProfileName(resume);

  return [
    { id: 'avatar', label: '头像', value: getResumeEditAvatarText(profileName), type: 'avatar', helper: '' },
    { id: 'name', label: '姓名', value: profileName, helper: '' },
    { id: 'gender', label: '性别', value: resume?.basicInfo.genderText ?? '性别待补充', helper: '' },
    { id: 'work-years', label: '工作年限', value: resume?.basicInfo.workYears ?? '工作年限待补充', helper: '' },
    { id: 'phone', label: '手机号', value: resume?.basicInfo.mobileMasked ?? '手机号待补充', helper: '手机号只有在你主动与企业交换时，才会告知对方' },
    { id: 'wechat', label: '微信号', value: resume?.basicInfo.wechatMasked ?? '微信待补充', helper: '微信号只有在你主动与企业交换时，才会告知对方' },
    { id: 'age', label: '年龄', value: resume?.basicInfo.ageText ?? '年龄待补充', helper: '' },
    { id: 'education', label: '最高学历', value: resume?.basicInfo.highestEducation ?? '学历待补充', helper: '' }
  ];
}

export function getResumeAdvantageText(resume: ResumeCenterViewModel | undefined) {
  return resume?.personalAdvantage ?? '';
}

export function createResumeSectionRows(section: ResumeEditSection, resume: ResumeCenterViewModel | undefined): ResumeEditRow[] {
  if (section === 'work') {
    return workRows;
  }

  if (section === 'education') {
    return educationRows;
  }

  if (section === 'skills') {
    return [{ id: 'skills', label: '技能标签', value: resume?.skills.join('、') || '技能待补充' }];
  }

  return [];
}

export function getResumeEditPendingToast(label: string) {
  return `${label}编辑能力正在接入`;
}

export function getResumeEditSavePendingToast() {
  return '保存能力正在接入';
}
