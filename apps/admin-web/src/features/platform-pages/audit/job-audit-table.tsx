'use client';

import { Button, Empty, Popconfirm, Space, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import {
  canApproveJob,
  canRejectJob,
  jobAuditStatusLabelMap,
} from './job-audit-api';
import type { JobAuditRow, JobAuditStatus } from './job-audit-api';

const { Text } = Typography;
export const JOB_AUDIT_STATUS_RENDER_MODE = 'dot_text' as const;
export const JOB_AUDIT_TABLE_SCROLL_X = 1040;

type JobAuditTableProps = {
  rows: JobAuditRow[];
  loading?: boolean;
  onDetail: (job: JobAuditRow) => void;
  onLog: (job: JobAuditRow) => void;
  onApprove: (job: JobAuditRow) => void;
  onReject: (auditTaskId: string) => void;
  emptyText?: ReactNode;
};

const auditStatusDotClassMap: Record<JobAuditStatus, string> = {
  platform_pending: 'admin-status-dot-pending',
  approved: 'admin-status-dot-approved',
  rejected: 'admin-status-dot-rejected',
  not_audit_task: 'admin-status-dot-muted',
};

function renderAuditStatus(status: JobAuditStatus) {
  return (
    <span className="admin-status-text">
      <span className={`admin-status-dot ${auditStatusDotClassMap[status]}`} aria-hidden="true" />
      <span>{jobAuditStatusLabelMap[status]}</span>
    </span>
  );
}

export function JobAuditTable({
  rows,
  loading,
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
      title: '企业',
      dataIndex: 'companyName',
      width: 220,
      ellipsis: true,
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
        <div className="admin-table-actions">
          <Space size={8} className="admin-table-action-row">
            <Button type="link" onClick={() => onDetail(record)}>
              查看
            </Button>
            <Button type="link" onClick={() => onLog(record)}>
              日志
            </Button>
          </Space>
          <Space size={8} className="admin-table-action-row">
            <Popconfirm
              title="确认通过职位发布审核？"
              okText="通过"
              cancelText="取消"
              onConfirm={() => onApprove(record)}
            >
              <Button type="link" disabled={!canApproveJob(record.auditStatus)}>
                通过
              </Button>
            </Popconfirm>
            <Button
              danger
              type="link"
              disabled={!canRejectJob(record.auditStatus)}
              onClick={() => onReject(record.auditTaskId)}
            >
              驳回
            </Button>
          </Space>
        </div>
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
        pageSize: 10,
        showSizeChanger: false,
      }}
      rowKey="auditTaskId"
      scroll={{ x: JOB_AUDIT_TABLE_SCROLL_X }}
      size="middle"
      tableLayout="fixed"
    />
  );
}
