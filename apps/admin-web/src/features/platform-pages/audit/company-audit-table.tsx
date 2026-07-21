'use client';

import { Avatar, Empty, Space, Table, Typography } from 'antd';
import type { Key } from 'react';
import type { ReactNode } from 'react';
import type { ColumnsType } from 'antd/es/table';
import type { TablePaginationConfig } from 'antd/es/table';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import {
  canApproveCompany,
  canRejectCompany,
  getCompanyOnboardingStatusMeta,
} from './audit.model';
import type { CompanyOnboardingReviewRow, CompanyOnboardingReviewStatus } from './audit.model';

const { Text } = Typography;
export const COMPANY_AUDIT_STATUS_RENDER_MODE = 'dot_text' as const;
export const COMPANY_AUDIT_TABLE_SCROLL_X = 1420;

function getLogoFallback(companyName: string) {
  return companyName.trim().slice(0, 1) || '企';
}

type CompanyAuditTableProps = {
  rows: CompanyOnboardingReviewRow[];
  loading?: boolean;
  selectedRowKeys: Key[];
  onSelectRows: (keys: Key[]) => void;
  onLog: (company: CompanyOnboardingReviewRow) => void;
  onApprove: (company: CompanyOnboardingReviewRow) => void;
  onReject: (companyKey: string) => void;
  pagination: TablePaginationConfig;
  onPageChange: (pagination: TablePaginationConfig) => void;
  emptyText?: ReactNode;
};

export function CompanyAuditTable({
  rows,
  loading,
  selectedRowKeys,
  onSelectRows,
  onLog,
  onApprove,
  onReject,
  pagination,
  onPageChange,
  emptyText,
}: CompanyAuditTableProps) {
  const renderStatus = (status: CompanyOnboardingReviewStatus) => (
    <AdminStatusBadge {...getCompanyOnboardingStatusMeta(status)} strong />
  );

  const columns: ColumnsType<CompanyOnboardingReviewRow> = [
    {
      title: '公司全称',
      dataIndex: 'companyName',
      width: 300,
      render: (companyName, record) => (
        <Space align="center" size={10} className="admin-company-cell">
          <Avatar
            alt={`${companyName} logo`}
            className="admin-company-logo"
            shape="square"
            size={32}
          >
            {getLogoFallback(companyName)}
          </Avatar>
          <Space orientation="vertical" size={0}>
            <Text strong ellipsis={{ tooltip: companyName }} className="admin-company-name">
              {companyName}
            </Text>
            <Text type="secondary" ellipsis={{ tooltip: record.creditCode }} className="admin-company-code">
              {record.creditCode}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: '公司简称',
      dataIndex: 'companyShortName',
      width: 130,
      ellipsis: true,
    },
    {
      title: '行业',
      dataIndex: 'industry',
      width: 120,
      ellipsis: true,
    },
    {
      title: '公司性质/形式',
      dataIndex: 'companyNature',
      width: 130,
      ellipsis: true,
    },
    { title: '招聘联系人', dataIndex: 'recruitmentContactName', width: 110, ellipsis: true },
    { title: '招聘联系人手机号', dataIndex: 'recruitmentContactMobile', width: 140 },
    { title: '提交时间', dataIndex: 'submittedAt', width: 130 },
    {
      title: '审核策略',
      dataIndex: 'auditPolicySummary',
      width: 190,
      ellipsis: true,
    },
    {
      title: '当前状态',
      dataIndex: 'status',
      width: 130,
      render: renderStatus,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <AdminTableActionRow>
          <AdminTableActionButton href={`/audit/company-onboarding/${encodeURIComponent(record.key)}`}>
            查看详情
          </AdminTableActionButton>
          <AdminTableActionButton onClick={() => onLog(record)}>
            审核日志
          </AdminTableActionButton>
          <AdminTableActionButton
            disabled={!canApproveCompany(record.status)}
            onClick={() => onApprove(record)}
          >
            审核通过
          </AdminTableActionButton>
          <AdminTableActionButton
            danger
            disabled={!canRejectCompany(record.status)}
            onClick={() => onReject(record.key)}
          >
            审核驳回
          </AdminTableActionButton>
        </AdminTableActionRow>
      ),
    },
  ];

  return (
    <Table
      rowSelection={{
        selectedRowKeys,
        onChange: onSelectRows,
        getCheckboxProps: (record) => ({
          disabled: !canApproveCompany(record.status),
        }),
      }}
      columns={columns}
      dataSource={rows}
      loading={loading}
      locale={{
        emptyText: emptyText ?? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无公司入驻审核任务" />
        ),
      }}
      pagination={pagination}
      onChange={onPageChange}
      rowKey="key"
      scroll={{ x: COMPANY_AUDIT_TABLE_SCROLL_X }}
      size="middle"
      tableLayout="fixed"
    />
  );
}
