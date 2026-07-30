import type { CompanyOnboardingDetail } from '../src/features/platform-pages/audit/company-onboarding-api';

declare const detail: CompanyOnboardingDetail;

// 公司审核详情只能将材料 fileId 交给受控管理员预览路径，不能保留原始 fileUrl 镜像字段。
// @ts-expect-error Company audit detail must not expose a raw material URL.
detail.logoUrl;
