import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { JobStatus } from '@nuanyi/shared-kernel';

import { CompanyOnboardingDomainService } from '../domain/company-onboarding/company-onboarding.domain-service';
import { JobPostingDomainService } from '../domain/jobs/job-posting.domain-service';
import { AppConfigService } from '../foundation/config/config.service';

const DEFAULT_COMPANY_ID = 'company-1';
const DEFAULT_ACCOUNT_ID = 'account-admin';
const DEFAULT_COMPANY_NAME = '暖益科技有限公司';
const DEFAULT_JOB_TITLE = '产品经理';
const DISABLE_DEFAULT_DEV_SEED_FLAG = 'NUNYI_API_DISABLE_DEFAULT_DEV_SEED';

export interface DefaultDevAcceptanceSeedDependencies {
  companyOnboarding: CompanyOnboardingDomainService;
  jobs: JobPostingDomainService;
}

export function seedDefaultDevAcceptanceData({
  companyOnboarding,
  jobs,
}: DefaultDevAcceptanceSeedDependencies): void {
  if (!companyOnboarding.getLatestByCompanyId(DEFAULT_COMPANY_ID)) {
    companyOnboarding.submit(
      {
        companyId: DEFAULT_COMPANY_ID,
        adminMobile: '13800000000',
        companyName: DEFAULT_COMPANY_NAME,
        companyShortName: '暖益科技',
        unifiedSocialCreditCode: '91330106MA7NUANYI1',
        legalPersonName: '梁启明',
        companyNature: '民营企业',
        industry: '互联网/软件/信息技术',
        registeredAddress: '浙江省杭州市西湖区暖益路 88 号',
        accessibilityTags: ['可远程', '无障碍办公'],
        recruitmentContactName: '企业管理员',
        recruitmentContactMobile: '13800000000',
        landlinePhone: '057188888888',
        contactEmail: 'hr@nuanyi.example',
        businessLicenseFile: {
          fileId: 'license-company-1',
          fileName: '营业执照-暖益科技有限公司.pdf',
          fileUrl: 'https://example.com/license-company-1.pdf',
          mimeType: 'application/pdf',
        },
      },
      {
        enableThirdPartyVerification: false,
        enablePlatformAudit: false,
      },
    );
  }

  if (jobs.listByCompany(DEFAULT_COMPANY_ID).some((job) => job.title === DEFAULT_JOB_TITLE)) {
    return;
  }

  const draft = jobs.saveDraft({
    companyId: DEFAULT_COMPANY_ID,
    companyName: DEFAULT_COMPANY_NAME,
    accountId: DEFAULT_ACCOUNT_ID,
    companyAuthStatus: 'approved',
    title: DEFAULT_JOB_TITLE,
    salaryMode: 'range',
    salaryRange: {
      min: 10000,
      max: 20000,
      months: 13,
    },
    salaryMin: 10000,
    salaryMax: 20000,
    salaryMonths: 13,
    headcount: 2,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['产品经理', '互联网'],
    accessibilityTags: ['可远程', '无障碍办公'],
    description: '负责暖益招聘产品的需求分析、流程设计和跨端体验优化。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '暖益路 88 号',
    latitude: 30.123456,
    longitude: 120.123456,
  });
  const pending = jobs.submitForAudit(draft.jobId, {
    companyId: DEFAULT_COMPANY_ID,
    accountId: DEFAULT_ACCOUNT_ID,
  });
  const approved = jobs.review({
    auditTaskId: pending.auditTaskId ?? '',
    reviewerId: 'admin-dev-seed',
    result: 'approved',
  });
  const published = jobs.publish(approved.jobId, {
    companyId: DEFAULT_COMPANY_ID,
    accountId: DEFAULT_ACCOUNT_ID,
  });

  if (published.status !== JobStatus.Published) {
    throw new Error('Default dev job seed must end in published status');
  }
}

export function shouldSeedDefaultDevAcceptanceData(env: NodeJS.ProcessEnv = process.env): boolean {
  return env[DISABLE_DEFAULT_DEV_SEED_FLAG] !== '1';
}

@Injectable()
export class DefaultDevAcceptanceSeedService implements OnApplicationBootstrap {
  constructor(
    @Inject(AppConfigService)
    private readonly configService: AppConfigService,
    @Inject(CompanyOnboardingDomainService)
    private readonly companyOnboarding: CompanyOnboardingDomainService,
    @Inject(JobPostingDomainService)
    private readonly jobs: JobPostingDomainService,
  ) {}

  onApplicationBootstrap(): void {
    if (
      this.configService.databaseUrl
      || process.env.NODE_ENV !== 'test'
      || process.env.NUNYI_API_PERSISTENCE_MODE !== 'memory'
    ) {
      return;
    }

    if (!shouldSeedDefaultDevAcceptanceData()) {
      return;
    }

    seedDefaultDevAcceptanceData({
      companyOnboarding: this.companyOnboarding,
      jobs: this.jobs,
    });
  }
}
