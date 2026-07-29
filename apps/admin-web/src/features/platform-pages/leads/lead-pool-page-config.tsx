'use client';

import { Space, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import {
  deliveryStatusLabelMap,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
} from './lead-pool-api';
import type { LeadPoolListQuery, LeadPoolRow, LeadPoolSlaStatus, LeadPoolStatus } from './lead-pool-api';

const { Text } = Typography;

export const leadStatusOptions: Array<{ label: string; value: LeadPoolStatus | 'all' }> = [
  { label: '全部', value: 'all' },
  ...leadPoolWorkflowStatuses.map((status) => ({ label: leadStatusLabelMap[status], value: status })),
];

export const leadStatusTabItems = leadStatusOptions.map((option) => ({
  key: option.value,
  label: option.label,
}));

export const cityOptions = [
  { label: '全部城市', value: 'all' },
  { label: '上海市', value: '上海市' },
  { label: '杭州市', value: '杭州市' },
  { label: '苏州市', value: '苏州市' },
  { label: '南京市', value: '南京市' },
  { label: '成都市', value: '成都市' },
];

export const slaStatusOptions: Array<{ label: string; value: LeadPoolSlaStatus }> = [
  { label: '全部', value: 'all' },
  { label: '超过 2 天未推进', value: 'overdue' },
];

export const initialLeadPoolQuery: LeadPoolListQuery = { leadStatus: 'all', city: 'all', slaStatus: 'all' };

export type LeadPoolFilterValues = {
  keyword?: string;
  companyName?: string;
  jobTitle?: string;
  city?: string;
  slaStatus?: LeadPoolSlaStatus;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

function renderStatus(status: LeadPoolStatus) {
  return <AdminStatusBadge {...leadStatusBadgeMetaMap[status]} />;
}

export function toListQuery(
  values: LeadPoolFilterValues,
  leadStatus: LeadPoolStatus | 'all' = 'all',
): LeadPoolListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    companyName: values.companyName,
    jobTitle: values.jobTitle,
    leadStatus,
    city: values.city,
    slaStatus: values.slaStatus,
    dateRange,
  };
}

export function buildLeadPoolColumns(renderLeadActions: (row: LeadPoolRow) => ReactNode): ColumnsType<LeadPoolRow> {
  return [
    {
      title: '求职者',
      dataIndex: 'candidateName',
      width: 150,
      render: (candidateName: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text strong>{candidateName}</Text>
          <Text type="secondary">{row.maskedMobile}</Text>
        </Space>
      ),
    },
    { title: '投递职位', dataIndex: 'jobTitle', width: 180, ellipsis: true },
    { title: '公司名称', dataIndex: 'companyName', width: 220, ellipsis: true },
    { title: '城市', dataIndex: 'city', width: 100 },
    {
      title: '当前状态',
      dataIndex: 'leadStatus',
      width: 150,
      render: renderStatus,
    },
    {
      title: '简历匹配状态',
      dataIndex: 'applicationStatus',
      width: 150,
      render: (applicationStatus) => deliveryStatusLabelMap[applicationStatus as keyof typeof deliveryStatusLabelMap],
    },
    {
      title: '当前状态持续时间',
      dataIndex: 'statusDurationLabel',
      width: 180,
      render: (statusDurationLabel: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text>{leadStatusLabelMap[row.leadStatus]}</Text>
          <Text type={row.isResumeSlaOverdue ? 'danger' : 'secondary'}>{statusDurationLabel}</Text>
        </Space>
      ),
    },
    {
      title: '客服 / 最近跟进',
      dataIndex: 'currentStaff',
      width: 160,
      render: (currentStaff: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text>{currentStaff}</Text>
          <Text type="secondary">{leadSourceLabelMap[row.source]}</Text>
        </Space>
      ),
    },
    {
      title: '完单原因',
      dataIndex: 'completionReason',
      width: 160,
      render: (completionReason?: string) => completionReason || '-',
    },
    { title: '投递时间', dataIndex: 'appliedAt', width: 160 },
    { title: '最近更新时间', dataIndex: 'updatedAt', width: 160 },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 150,
      render: (_, row) => renderLeadActions(row),
    },
  ];
}
