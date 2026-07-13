'use client';

import { Empty, Space, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import {
  canApproveJob,
  canRejectJob,
  jobAuditStatusMetaMap,
} from './job-audit-api';
import type { JobAuditRow, JobAuditStatus } from './job-audit-api';

const { Text } = Typography;
export const JOB_AUDIT_STATUS_RENDER_MODE = 'dot_text' as const;
export const JOB_AUDIT_TABLE_SCROLL_X = 1040;

type JobAuditTableProps = {
  rows: JobAuditRow[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  loading?: boolean;
  onPageChange: (page: number, pageSize: number) => void;
  onDetail: (job: JobAuditRow) => void;
  onLog: (job: JobAuditRow) => void;
  onApprove: (job: JobAuditRow) => void;
  onReject: (auditTaskId: string) => void;
  emptyText?: ReactNode;
};

function renderAuditStatus(status: JobAuditStatus) {
  return <AdminStatusBadge {...jobAuditStatusMetaMap[status]} />;
}

export function JobAuditTable({
  rows,
  pagination,
  loading,
  onPageChange,
  onDetail,
  onLog,
  onApprove,
  onReject,
  emptyText,
}: JobAuditTableProps) {
  const columns: ColumnsType<JobAuditRow> = [
    {
      title: '职位名称',
      dataIndex: 'jobTitle',
      width: 260,
      render: (value: string) => (
        <Text strong ellipsis={{ tooltip: value }}>
          {value}
        </Text>
      ),
    },
    {
      title: '企业 / 职位编号',
      dataIndex: 'companyName',
      width: 240,
      render: (companyName: string, record) => (
        <Space direction="vertical" size={0}>
          <Text ellipsis={{ tooltip: companyName }}>{companyName}</Text>
          <Text type="secondary">{record.jobId}</Text>
        </Space>
      ),
    },
    {
      title: '审核状态',
      dataIndex: 'auditStatus',
      width: 130,
      render: renderAuditStatus,
    },
    { title: '提交时间', dataIndex: 'submittedAt', width: 160 },
    {
      title: '操作',
      key: 'action',
      width: 170,
      render: (_, record) => (
        <AdminTableActionRow>
          <AdminTableActionButton onClick={() => onDetail(record)}>
            查看详情
          </AdminTableActionButton>
          <AdminTableActionButton onClick={() => onLog(record)}>
            日志
          </AdminTableActionButton>
          <AdminTableActionButton
            disabled={!canApproveJob(record.auditStatus)}
            onClick={() => onApprove(record)}
          >
            审核通过
          </AdminTableActionButton>
          <AdminTableActionButton
            danger
            disabled={!canRejectJob(record.auditStatus)}
            onClick={() => onReject(record.auditTaskId)}
          >
            审核驳回
          </AdminTableActionButton>
        </AdminTableActionRow>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={rows}
      loading={loading}
      locale={{
        emptyText: emptyText ?? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无职位发布审核任务" />
        ),
      }}
      pagination={{
        current: pagination.page,
        pageSize: pagination.pageSize,
        total: pagination.total,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
        onChange: onPageChange,
      }}
      rowKey="auditTaskId"
      scroll={{ x: JOB_AUDIT_TABLE_SCROLL_X }}
      size="middle"
      tableLayout="fixed"
    />
  );
}
