import type { StoredJobExpectation } from '@/adapters/job-expectation-mapper';
import type { ResumeCenterViewModel, ResumeExperienceSummary } from '@/types/models';

interface ResumeDisplayField {
  label: string;
  value: string;
}

interface ResumeWorkExperienceDisplay {
  id: string;
  ariaLabel: string;
  fields: ResumeDisplayField[];
  content: ResumeDisplayField;
  performance?: ResumeDisplayField;
}

interface ResumeEducationExperienceDisplay {
  id: string;
  ariaLabel: string;
  fields: ResumeDisplayField[];
}

function createExpectationDisplay(item: StoredJobExpectation) {
  return {
    id: item.id,
    text: [item.title, item.workCity, item.salaryRange].join(' | ')
  };
}

function createWorkExperienceDisplay(item: ResumeExperienceSummary): ResumeWorkExperienceDisplay {
  return {
    id: item.id,
    ariaLabel: `编辑工作经历，${item.organization}，${item.title}`,
    fields: [
      { label: '公司名称', value: item.organization },
      { label: '职位', value: item.title },
      { label: '任职时间', value: item.period }
    ],
    content: { label: '工作内容', value: item.summary },
    performance: item.performance ? { label: '工作业绩', value: item.performance } : undefined
  };
}

function createEducationExperienceDisplay(item: ResumeExperienceSummary): ResumeEducationExperienceDisplay {
  return {
    id: item.id,
    ariaLabel: `编辑教育经历，${item.organization}，${item.title}`,
    fields: [
      { label: '学校名称', value: item.organization },
      { label: '学历', value: item.title },
      { label: '专业', value: item.summary },
      { label: '在校时间', value: item.period }
    ]
  };
}

export function createResumeDisplayData(resume: ResumeCenterViewModel, expectations: StoredJobExpectation[]) {
  return {
    expectations: expectations.map(createExpectationDisplay),
    workExperiences: resume.workExperiences.map(createWorkExperienceDisplay),
    educationExperiences: resume.educationExperiences.map(createEducationExperienceDisplay)
  };
}
