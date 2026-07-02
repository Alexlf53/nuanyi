'use client';

import { ReviewLogDrawer } from '../shared/review-log-drawer';
import type { JobAuditLogDetail } from './job-audit-api';

type JobAuditLogDrawerProps = {
  detail: JobAuditLogDetail | null;
  errorMessage?: string | null;
  loading?: boolean;
  open: boolean;
  onClose: () => void;
  onPageChange: (page: number, pageSize: number) => void;
};

export function JobAuditLogDrawer({
  detail,
  errorMessage,
  loading,
  open,
  onClose,
  onPageChange,
}: JobAuditLogDrawerProps) {
  return (
    <ReviewLogDrawer
      title="职位审核日志"
      open={open}
      onClose={onClose}
      loading={loading}
      errorMessage={errorMessage}
      profileTitle="职位资料"
      logAriaLabel="职位审核日志列表"
      emptyDetailDescription="请选择职位查看审核日志"
      emptyLogsDescription="暂无职位审核日志"
      onPageChange={onPageChange}
      detail={
        detail
          ? {
              profileFields: [
                { key: 'jobTitle', label: '职位名称', value: detail.profile.jobTitle, wide: true },
                { key: 'companyName', label: '企业', value: detail.profile.companyName, wide: true },
              ],
              logs: detail.logs.map((log) => ({
                key: `${log.operation}-${log.time}-${log.remark}`,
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
