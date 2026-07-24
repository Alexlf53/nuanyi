export const resumeGenderOptions = ['男', '女'] as const;

export type ResumeGender = (typeof resumeGenderOptions)[number];

export const resumeEducationOptions = [
  '初中及以下',
  '中专/中技',
  '高中',
  '大专',
  '本科',
  '硕士',
  '博士',
] as const;

export type ResumeEducation = (typeof resumeEducationOptions)[number];

export const resumeWorkYearsOptions = [
  '应届生',
  '1年以内',
  '1-3年',
  '3-5年',
  '5-10年',
  '10年以上',
] as const;

export type ResumeWorkYears = (typeof resumeWorkYearsOptions)[number];

export const resumeFieldLabels = {
  highestEducation: '最高学历',
  workYears: '工作年限',
  resumeEducation: '简历最高学历',
  resumeExperience: '简历工作年限',
} as const;

export type ResumeFieldKey = keyof typeof resumeFieldLabels;
