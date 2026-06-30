'use client';

import { Button, Empty, Popconfirm, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import {
  canApproveJob,
  canRejectJob,
  jobAuditStatusLabelMap,
  jobListingStatusLabelMap,
} from './job-audit-api';
import type { JobAuditRow, JobAuditStatus, JobListingStatus } from './job-audit-api';

const { Text } = Typography;

type JobAuditTableProps = {
  rows: JobAuditRow[];
  loading?: boolean;
  onDetail: (job: JobAuditRow) => void;
  onLog: (job: JobAuditRow) => void;
  onApprove: (job: JobAuditRow) => void;
  onReject: (auditTaskId: string) => void;
  emptyText?: ReactNode;
};

const auditStatusColorMap: Record<JobAuditStatus, string> = {
  platform_pending: 'gold',
  risk_review: 'orange',
  approved: 'green',
  rejected: 'red',
};

const listingStatusColorMap: Record<JobListingStatus, string> = {
  draft: 'default',
  pending: 'blue',
  online: 'green',
  offline: 'default',
};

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
      width: 220,
      render: (value: string) => (
        <Text strong ellipsis={{ tooltip: value }}>
          {value}
        </Text>
      ),
    },
    {
      title: '企业',
      dataIndex: 'companyName',
      width: 180,
      ellipsis: true,
    },
    {
      title: '审核状态',
      dataIndex: 'auditStatus',
      width: 130,
      render: (status: JobAuditStatus) => (
        <Tag color={auditStatusColorMap[status]}>{jobAuditStatusLabelMap[status]}</Tag>
      ),
    },
    {
      title: '上下架状态',
      dataIndex: 'listingStatus',
      width: 120,
      render: (status: JobListingStatus) => (
        <Tag color={listingStatusColorMap[status]}>{jobListingStatusLabelMap[status]}</Tag>
      ),
    },
    { title: '提交时间', dataIndex: 'submittedAt', width: 160 },
    { title: '风控结果', dataIndex: 'riskResult', width: 180, ellipsis: true },
    {
      title: '操作',
      key: 'action',
      width: 160,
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
      size="middle"
      tableLayout="fixed"
    />
  );
}
