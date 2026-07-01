'use client';

import { Avatar, Button, Empty, Popconfirm, Space, Table, Typography } from 'antd';
import Link from 'next/link';
import type { Key } from 'react';
import type { ReactNode } from 'react';
import type { ColumnsType } from 'antd/es/table';
import {
  canApproveCompany,
  canRejectCompany,
  getCompanyOnboardingStatusColor,
  getCompanyOnboardingStatusLabel,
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
  emptyText,
}: CompanyAuditTableProps) {
  const renderStatus = (status: CompanyOnboardingReviewStatus) => (
    <span className="admin-status-text">
      <span
        className={`admin-status-dot admin-status-dot-${getCompanyOnboardingStatusColor(status)}`}
      />
      <Text strong>{getCompanyOnboardingStatusLabel(status)}</Text>
    </span>
  );

  const columns: ColumnsType<CompanyOnboardingReviewRow> = [
    {
      title: '企业全称',
      dataIndex: 'companyName',
      width: 300,
      render: (companyName, record) => (
        <Space align="center" size={10} className="admin-company-cell">
          <Avatar
            alt={`${companyName} logo`}
            className="admin-company-logo"
            shape="square"
            size={32}
            src={record.logoUrl || undefined}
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
      title: '企业简称',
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
      title: '企业性质/形式',
      dataIndex: 'companyNature',
      width: 130,
      ellipsis: true,
    },
    { title: '招聘联系人', dataIndex: 'recruitmentContactName', width: 110, ellipsis: true },
    { title: '招聘联系人手机号', dataIndex: 'recruitmentContactMobile', width: 140 },
    { title: '提交时间', dataIndex: 'submittedAt', width: 130 },
    {
      title: '审核开关',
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
        <div className="admin-table-actions">
          <Space size={8} className="admin-table-action-row">
            <Link href={`/audit/company-onboarding/${encodeURIComponent(record.key)}`}>查看</Link>
            <Button type="link" onClick={() => onLog(record)}>
              日志
            </Button>
          </Space>
          <Space size={8} className="admin-table-action-row">
            <Popconfirm
              title="确认通过企业入驻审核？"
              okText="通过"
              cancelText="取消"
              onConfirm={() => onApprove(record)}
            >
              <Button type="link" disabled={!canApproveCompany(record.status)}>
                通过
              </Button>
            </Popconfirm>
            <Button
              danger
              type="link"
              disabled={!canRejectCompany(record.status)}
              onClick={() => onReject(record.key)}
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
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无企业入驻审核任务" />
        ),
      }}
      pagination={{
        pageSize: 10,
        showSizeChanger: false,
      }}
      rowKey="key"
      scroll={{ x: COMPANY_AUDIT_TABLE_SCROLL_X }}
      size="middle"
      tableLayout="fixed"
    />
  );
}
