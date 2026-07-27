import { applicationCheckItems } from './mp-fixture';
import { loadDisabilityCertificationView } from './disability-certification-adapter';
import { createMiniappApplication, precheckMiniappApplication } from './miniapp-application-api';
import { createResumeReadinessItems, loadCurrentResume } from './resume-adapter';
import { getJobDetail, loadJobDetail } from './job-adapter';
import type { JobSummary } from '@/types/models';

const missingJobSummary: JobSummary = {
  id: 'job-api-missing',
  publicationState: 'published',
  title: '职位信息未加载',
  salaryRange: '待同步',
  companyName: '企业信息待同步',
  companyId: 'company-api-missing',
  companyScale: '规模待同步',
  companyIndustry: '行业待同步',
  companyCertified: false,
  companyDescription: '企业说明待同步',
  recommendationReasons: [],
  tags: [],
  accessibilityTags: [],
  workCity: '地区待同步',
  workDistrict: '地区待同步',
  workAddress: '地址待同步',
  workAddressDetail: '地址待同步',
  distanceText: '距离待同步',
  experienceRequirement: '经验待同步',
  educationRequirement: '学历待同步',
  detail: '职位信息暂未同步，请返回列表重新进入。',
  headcount: 0,
  headcountText: '招聘人数待同步',
  workTime: '工作时间待同步',
  benefits: [],
  statusText: '职位信息待同步',
  statusDescription: '职位状态以企业发布和平台审核结果为准。',
  publishedAt: '',
  publishedAtText: '发布时间待同步',
};

export function getApplicationCheckData(jobId?: string) {
  return {
    job: getJobDetail() ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id },
    fallbackApplicationId: '',
    items: applicationCheckItems,
    resumeMissingFields: ['基础信息、求职期望、教育经历、工作经历或附件简历'],
  };
}

export async function loadApplicationCheckData(jobId?: string) {
  const job = (await loadJobDetail(jobId)) ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id };
  const certification = await loadDisabilityCertificationView();
  const resume = await loadCurrentResume();
  const readinessItems = createResumeReadinessItems(resume);
  const resumeMissingFields = readinessItems.filter((item) => !item.complete).map((item) => item.title);

  return {
    ...getApplicationCheckData(jobId),
    job,
    items: [
      ...readinessItems.map((item) => ({
        id: item.id,
        title: item.title,
        statusText: item.statusText,
        actionText: item.complete ? '查看' : '去完善',
        complete: item.complete,
        mockAction: { type: 'resume' as const },
      })),
      ...applicationCheckItems.map((item) => item.id === 'disability-auth'
        ? {
            ...item,
            statusText: certification.status.label,
            actionText: certification.status.key === 'not_submitted' ? '去认证' : '查看认证',
            complete: certification.status.tone === 'success',
          }
        : item),
    ],
    resumeMissingFields,
  };
}

export async function precheckApplication(jobId: string) {
  return precheckMiniappApplication({ jobId });
}

export async function createApplication(jobId: string) {
  return createMiniappApplication({ jobId });
}
