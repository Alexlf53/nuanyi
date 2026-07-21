import type {
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
  OfficialLeadCompletePayload,
  OfficialLeadFollowupPayload,
  OfficialLeadListQuery,
} from './official-leads-contract';

const companyLeads: CompanyOnboardingOfficialLeadDetail[] = [
  {
    key: 'official-company-lead-1',
    leadId: 'official-company-lead-1',
    kind: 'company_onboarding',
    companyName: '上海同行科技有限公司',
    contactName: '王丽',
    maskedMobile: '138****2291',
    roleTitle: '行政主管',
    source: 'official_website_contact',
    submittedAt: '2026-07-08 10:15',
    updatedAt: '2026-07-08 10:15',
    leadStatus: 'pending_assignment',
    currentStaff: '待分配',
    latestRemark: '官网提交企业入驻咨询，待首次联系。',
    timeline: [{ key: 'official-company-lead-1-created', time: '2026-07-08 10:15', title: '提交线索', remark: '官网联系我们表单创建企业入驻线索。' }],
  },
  {
    key: 'official-company-lead-2',
    leadId: 'official-company-lead-2',
    kind: 'company_onboarding',
    companyName: '杭州安澜服务有限公司',
    contactName: '陈峰',
    maskedMobile: '139****8120',
    roleTitle: '招聘经理',
    source: 'official_website_contact',
    submittedAt: '2026-07-08 14:20',
    updatedAt: '2026-07-09 09:10',
    leadStatus: 'following',
    currentStaff: 'platform-ops-demo',
    latestRemark: '已确认企业有残障岗位招聘需求，待补充营业信息。',
    timeline: [
      { key: 'official-company-lead-2-created', time: '2026-07-08 14:20', title: '提交线索', remark: '官网联系我们表单创建企业入驻线索。' },
      { key: 'official-company-lead-2-follow', time: '2026-07-09 09:10', title: '电话跟进', remark: '确认企业本周补充基础资料。' },
    ],
  },
];

const disabilityLeads: DisabilityRegistrationOfficialLeadDetail[] = [
  {
    key: 'official-disability-lead-1',
    leadId: 'official-disability-lead-1',
    kind: 'disability_registration',
    contactName: '赵敏',
    maskedMobile: '137****1134',
    roleTitle: '本人咨询',
    isSelfRegistered: '是',
    disabilityCategory: '肢体残障',
    disabilityLevel: '三级',
    hasDisabilityCertificate: '有',
    source: 'official_website_contact',
    submittedAt: '2026-07-08 11:40',
    updatedAt: '2026-07-08 16:00',
    leadStatus: 'pending_follow',
    currentStaff: 'platform-ops-demo',
    latestRemark: '已分配，待首次回访确认求职诉求。',
    timeline: [
      { key: 'official-disability-lead-1-created', time: '2026-07-08 11:40', title: '提交线索', remark: '官网联系我们表单创建残障注册线索。' },
      { key: 'official-disability-lead-1-assigned', time: '2026-07-08 16:00', title: '完成分配', remark: '已分配给运营跟进。' },
    ],
  },
  {
    key: 'official-disability-lead-2',
    leadId: 'official-disability-lead-2',
    kind: 'disability_registration',
    contactName: '刘洋',
    maskedMobile: '136****5548',
    roleTitle: '家属代咨询',
    isSelfRegistered: '否',
    disabilityCategory: '听力残障',
    disabilityLevel: '四级',
    hasDisabilityCertificate: '待补充',
    source: 'official_website_contact',
    submittedAt: '2026-07-09 09:05',
    updatedAt: '2026-07-09 09:05',
    leadStatus: 'pending_assignment',
    currentStaff: '待分配',
    latestRemark: '官网提交注册咨询，待分配。',
    timeline: [{ key: 'official-disability-lead-2-created', time: '2026-07-09 09:05', title: '提交线索', remark: '官网联系我们表单创建残障注册线索。' }],
  },
];

function matchesKeyword(values: string[], keyword?: string) {
  if (!keyword?.trim()) {
    return true;
  }

  const target = keyword.trim();
  return values.some((value) => value.includes(target));
}

function inDateRange(value: string, dateRange?: [string, string] | null) {
  if (!dateRange) {
    return true;
  }

  const day = value.slice(0, 10);
  return day >= dateRange[0] && day <= dateRange[1];
}

function filterRows<T extends { leadStatus: string; submittedAt: string; contactName: string; maskedMobile: string; latestRemark: string }>(
  rows: T[],
  query: OfficialLeadListQuery = { page: 1, pageSize: 20 },
) {
  return rows.filter((row) =>
    matchesKeyword([row.contactName, row.maskedMobile, row.latestRemark], query.keyword) &&
    (!query.leadStatus || query.leadStatus === 'all' || row.leadStatus === query.leadStatus) &&
    inDateRange(row.submittedAt, query.dateRange),
  );
}

function updateCommonFields<T extends { leadId: string; currentStaff: string; leadStatus: string; latestRemark: string; updatedAt: string; timeline: Array<{ time: string; title: string; remark: string }> }>(
  rows: T[],
  leadId: string,
  updater: (row: T) => T,
) {
  const index = rows.findIndex((row) => row.leadId === leadId);
  if (index === -1) {
    throw new Error('线索不存在');
  }

  rows[index] = updater(rows[index]);
  return rows[index];
}

export const officialCompanyLeadMockApi = {
  async list(query: OfficialLeadListQuery = { page: 1, pageSize: 20 }): Promise<CompanyOnboardingOfficialLeadRow[]> {
    return filterRows(companyLeads, query);
  },
  async detail(leadId: string): Promise<CompanyOnboardingOfficialLeadDetail> {
    const detail = companyLeads.find((row) => row.leadId === leadId);
    if (!detail) throw new Error('线索不存在');
    return detail;
  },
  async assign({ leadId, assignedTo }: { leadId: string; assignedTo: string }) {
    return updateCommonFields(companyLeads, leadId, (row) => ({
      ...row,
      currentStaff: assignedTo,
      leadStatus: 'pending_follow' as const,
      updatedAt: '2026-07-09 11:00',
      latestRemark: `已分配给 ${assignedTo}，待首次跟进。`,
      timeline: [{ key: `${leadId}-assign`, time: '2026-07-09 11:00', title: '完成分配', remark: `已分配给 ${assignedTo}。` }, ...row.timeline],
    }));
  },
  async followup({ leadId, note, nextFollowAt }: OfficialLeadFollowupPayload) {
    return updateCommonFields(companyLeads, leadId, (row) => ({
      ...row,
      leadStatus: 'following' as const,
      updatedAt: '2026-07-09 11:10',
      latestRemark: nextFollowAt ? `${note} 下次跟进：${nextFollowAt}` : note,
      timeline: [{ key: `${leadId}-follow`, time: '2026-07-09 11:10', title: '记录跟进', remark: nextFollowAt ? `${note} 下次跟进：${nextFollowAt}` : note }, ...row.timeline],
    }));
  },
  async complete({ leadId, reason }: OfficialLeadCompletePayload) {
    return updateCommonFields(companyLeads, leadId, (row) => ({
      ...row,
      leadStatus: 'completed' as const,
      completionReason: reason,
      updatedAt: '2026-07-09 11:20',
      latestRemark: '已完成官网企业入驻线索处理。',
      timeline: [{ key: `${leadId}-complete`, time: '2026-07-09 11:20', title: '标记完单', remark: '已完成官网企业入驻线索处理。' }, ...row.timeline],
    }));
  },
};

export const officialDisabilityLeadMockApi = {
  async list(query: OfficialLeadListQuery = { page: 1, pageSize: 20 }): Promise<DisabilityRegistrationOfficialLeadRow[]> {
    return filterRows(disabilityLeads, query);
  },
  async detail(leadId: string): Promise<DisabilityRegistrationOfficialLeadDetail> {
    const detail = disabilityLeads.find((row) => row.leadId === leadId);
    if (!detail) throw new Error('线索不存在');
    return detail;
  },
  async assign({ leadId, assignedTo }: { leadId: string; assignedTo: string }) {
    return updateCommonFields(disabilityLeads, leadId, (row) => ({
      ...row,
      currentStaff: assignedTo,
      leadStatus: 'pending_follow' as const,
      updatedAt: '2026-07-09 11:00',
      latestRemark: `已分配给 ${assignedTo}，待首次跟进。`,
      timeline: [{ key: `${leadId}-assign`, time: '2026-07-09 11:00', title: '完成分配', remark: `已分配给 ${assignedTo}。` }, ...row.timeline],
    }));
  },
  async followup({ leadId, note, nextFollowAt }: OfficialLeadFollowupPayload) {
    return updateCommonFields(disabilityLeads, leadId, (row) => ({
      ...row,
      leadStatus: 'following' as const,
      updatedAt: '2026-07-09 11:10',
      latestRemark: nextFollowAt ? `${note} 下次跟进：${nextFollowAt}` : note,
      timeline: [{ key: `${leadId}-follow`, time: '2026-07-09 11:10', title: '记录跟进', remark: nextFollowAt ? `${note} 下次跟进：${nextFollowAt}` : note }, ...row.timeline],
    }));
  },
  async complete({ leadId, reason }: OfficialLeadCompletePayload) {
    return updateCommonFields(disabilityLeads, leadId, (row) => ({
      ...row,
      leadStatus: 'completed' as const,
      completionReason: reason,
      updatedAt: '2026-07-09 11:20',
      latestRemark: '已完成官网残障注册线索处理。',
      timeline: [{ key: `${leadId}-complete`, time: '2026-07-09 11:20', title: '标记完单', remark: '已完成官网残障注册线索处理。' }, ...row.timeline],
    }));
  },
};
