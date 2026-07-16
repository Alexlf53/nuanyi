'use client';

import { ReviewLogDrawer } from '../shared/review-log-drawer';
import type { CompanyOnboardingAuditLogDetail } from './company-onboarding-api';

type CompanyAuditLogDrawerProps = {
  detail: CompanyOnboardingAuditLogDetail | null;
  errorMessage?: string | null;
  loading?: boolean;
  open: boolean;
  onClose: () => void;
  onPageChange: (page: number, pageSize: number) => void;
};

export function CompanyAuditLogDrawer({
  detail,
  errorMessage,
  loading,
  open,
  onClose,
  onPageChange,
}: CompanyAuditLogDrawerProps) {
  return (
    <ReviewLogDrawer
      title="审核日志"
      open={open}
      onClose={onClose}
      loading={loading}
      errorMessage={errorMessage}
      profileTitle="公司资料"
      emptyDetailDescription="请选择公司查看审核日志"
      emptyLogsDescription="暂无审核日志"
      onPageChange={onPageChange}
      detail={
        detail
          ? {
              profileFields: [
                { key: 'adminMobile', label: '公司管理员手机号', value: detail.profile.adminMobile },
                { key: 'unifiedSocialCreditCode', label: '统一社会信用代码', value: detail.profile.unifiedSocialCreditCode },
                { key: 'companyName', label: '公司全称', value: detail.profile.companyName, wide: true },
              ],
              logs: detail.logs.map((log) => ({
                key: `${log.operation}-${log.time}-${log.remark || '-'}`,
                operation: log.operation,
                time: log.time,
                remark: log.remark,
              })),
              pagination: detail.pagination,
            }
          : null
      }
    />
  );
}
