import type { ResumeCenterViewModel } from '@/types/models';

export type ResumeEditSection = 'basic' | 'advantage' | 'work' | 'education' | 'skills';
export type ResumeEditAction = 'edit' | 'add';

export interface ResumeEditRow {
  id: string;
  label: string;
  value: string;
  type?: 'avatar';
  helper?: string;
  hint?: string;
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
    { id: 'avatar', label: '头像', value: getResumeEditAvatarText(profileName), type: 'avatar', helper: '', hint: '头像会跟着你的基础信息一起展示' },
    { id: 'name', label: '姓名', value: profileName, helper: '', hint: '姓名先补上，后面各分段会更好串起来' },
    { id: 'gender', label: '性别', value: resume?.basicInfo.genderText ?? '性别待补充', helper: '', hint: '基础信息先补完整，后面补经历会更顺' },
    { id: 'work-years', label: '工作年限', value: resume?.basicInfo.workYears ?? '工作年限待补充', helper: '', hint: '工作年限是简历判断的第一层信息' },
    { id: 'phone', label: '手机号', value: resume?.basicInfo.mobileMasked ?? '手机号待补充', helper: '手机号只有在你主动与企业交换时，才会告知对方', hint: '联系方式先留着，投递时再决定是否交换' },
    { id: 'wechat', label: '微信号', value: resume?.basicInfo.wechatMasked ?? '微信待补充', helper: '微信号只有在你主动与企业交换时，才会告知对方', hint: '微信号同样只在你主动分享时展示给企业' },
    { id: 'age', label: '年龄', value: resume?.basicInfo.ageText ?? '年龄待补充', helper: '', hint: '年龄和学历一起看，更容易判断岗位匹配' },
    { id: 'education', label: '最高学历', value: resume?.basicInfo.highestEducation ?? '学历待补充', helper: '', hint: '学历是基础门槛里最先看的分段之一' }
  ];
}

export function getResumeAdvantageText(resume: ResumeCenterViewModel | undefined) {
  return resume?.personalAdvantage ?? '';
}

export function createResumeSectionRows(section: ResumeEditSection, resume: ResumeCenterViewModel | undefined): ResumeEditRow[] {
  if (section === 'work') {
    return workRows.map((row, index) => ({
      ...row,
      hint: index === 0
        ? '先补公司和职位，再补时间，工作经历会更完整'
        : index === 1
          ? '行业是辅助理解字段，不必先填太复杂'
          : index === 2
            ? '时间先写清楚，后面才好判断经历顺序'
            : index === 3
              ? '职位名称先写常用叫法，后续还能再改'
              : index === 4
                ? '工作内容尽量写清做了什么'
                : index === 5
                  ? '业绩有就填，没有也不影响先保存'
                  : '部门信息是补充项，先留空也可以'
    }));
  }

  if (section === 'education') {
    return educationRows.map((row, index) => ({
      ...row,
      hint: index === 0
        ? '先把学校名称补上，后面学历和专业再完善'
        : index === 1
          ? '学历是教育分段里最先看的字段'
          : index === 2
            ? '专业可以先按学校常用写法填写'
            : index === 3
              ? '在校时间先补大概区间，后面还能继续改'
              : '在校经历是补充信息，没有也能先保存'
    }));
  }

  if (section === 'skills') {
    return [{ id: 'skills', label: '技能标签', value: resume?.skills.join('、') || '技能待补充', hint: '先补 3 到 5 个常用技能，再慢慢整理成组' }];
  }

  return [];
}

export function getResumeEditPendingToast(label: string) {
  return `${label}编辑功能准备中`;
}

export function getResumeEditSavePendingToast() {
  return '保存功能准备中';
}
