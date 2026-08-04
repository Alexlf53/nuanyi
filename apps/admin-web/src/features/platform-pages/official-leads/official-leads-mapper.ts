'use client';

import type {
  AdminMarketingContactLeadDetailDto,
  AdminMarketingContactLeadListItemDto,
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
  OfficialLeadCompletionReason,
  OfficialLeadKind,
} from './official-leads-contract';
import { formatAdminDateTime } from '../shared/admin-date-time';

function maskPhone(phone: string) {
  return phone.replace(/^(\d{3})\d{4}(\d+)/, '$1****$2');
}

function mapCompletionReason(value?: string): OfficialLeadCompletionReason | undefined {
  if (
    value === 'information_verified' ||
    value === 'duplicate_submission' ||
    value === 'not_reachable' ||
    value === 'other'
  ) {
    return value;
  }
  return undefined;
}

function buildBase(dto: AdminMarketingContactLeadListItemDto, kind: OfficialLeadKind) {
  return {
    key: dto.leadId,
    leadId: dto.leadId,
    kind,
    contactName: dto.contactName ?? dto.jobseekerName ?? '未命名联系人',
    maskedMobile: maskPhone(dto.phone),
    roleTitle: dto.position ?? '-',
    source: 'official_website_contact' as const,
    submittedAt: formatAdminDateTime(dto.createdAt),
    updatedAt: formatAdminDateTime(dto.latestUpdatedAt),
    leadStatus: dto.status,
    currentStaff: '待分配',
    latestRemark: '待跟进',
    completionReason: undefined,
  };
}

export function mapCompanyOnboardingLeadRow(dto: AdminMarketingContactLeadListItemDto): CompanyOnboardingOfficialLeadRow {
  return {
    ...buildBase(dto, 'company_onboarding'),
    companyName: dto.companyName ?? '未命名公司',
  };
}

export function mapDisabilityRegistrationLeadRow(dto: AdminMarketingContactLeadListItemDto): DisabilityRegistrationOfficialLeadRow {
  return {
    ...buildBase(dto, 'disability_registration'),
    isSelfRegistered: '待补充',
    disabilityCategory: '待补充',
    disabilityLevel: '待补充',
    hasDisabilityCertificate: '待补充',
  };
}

export function mapCompanyOnboardingLeadDetail(dto: AdminMarketingContactLeadDetailDto): CompanyOnboardingOfficialLeadDetail {
  return {
    ...mapCompanyOnboardingLeadRow(dto),
    contactMobile: dto.phone,
    currentStaff: dto.assignedTo ?? '待分配',
    latestRemark: dto.latestRemark ?? '待跟进',
    completionReason: mapCompletionReason(dto.completionReason),
    timeline: dto.followRecords.map((record) => ({
      key: record.followId,
      time: formatAdminDateTime(record.createdAt),
      title: record.contactResult,
      remark: record.note ?? '已记录跟进',
    })),
  };
}

export function mapDisabilityRegistrationLeadDetail(dto: AdminMarketingContactLeadDetailDto): DisabilityRegistrationOfficialLeadDetail {
  return {
    ...mapDisabilityRegistrationLeadRow(dto),
    contactMobile: dto.phone,
    isSelfRegistered: dto.selfJobSeeking ?? '待补充',
    disabilityCategory: dto.disabilityType ?? '待补充',
    disabilityLevel: dto.disabilityLevel ?? '待补充',
    hasDisabilityCertificate: dto.hasCertificate === undefined ? '待补充' : dto.hasCertificate ? '有' : '无',
    currentStaff: dto.assignedTo ?? '待分配',
    latestRemark: dto.latestRemark ?? '待跟进',
    completionReason: mapCompletionReason(dto.completionReason),
    timeline: dto.followRecords.map((record) => ({
      key: record.followId,
      time: formatAdminDateTime(record.createdAt),
      title: record.contactResult,
      remark: record.note ?? '已记录跟进',
    })),
  };
}
