'use client';

import { Button, Card, Descriptions, Empty, Form, Input, Space, Table, Tabs, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { buildCountedAdminTabItems } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { SearchCard } from '../shared/filter-card';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { OfficialLeadActionDialogs, type OfficialLeadAssignFormValues, type OfficialLeadCompleteFormValues, type OfficialLeadFollowupFormValues } from './official-leads-action-dialogs';
import { OfficialLeadsActionRow } from './official-leads-action-row';
import { OfficialLeadsDetailDrawer } from './official-leads-detail-drawer';
import type {
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
  OfficialLeadApi,
  OfficialLeadListQuery,
  OfficialLeadStatus,
} from './official-leads-contract';
import {
  officialLeadCompletionReasonLabelMap,
  officialLeadSourceLabelMap,
  officialLeadStatusLabelMap,
  officialLeadStatusMetaMap,
  officialLeadStatuses,
} from './official-leads-meta';

const { Text } = Typography;

type OfficialLeadRow = CompanyOnboardingOfficialLeadRow | DisabilityRegistrationOfficialLeadRow;
type OfficialLeadDetail = CompanyOnboardingOfficialLeadDetail | DisabilityRegistrationOfficialLeadDetail;

type FilterValues = {
  keyword?: string;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

type OfficialLeadsPageProps = {
  title: string;
  emptyText: string;
  keywordPlaceholder: string;
  kind: 'company_onboarding' | 'disability_registration';
  api: OfficialLeadApi<OfficialLeadRow, OfficialLeadDetail>;
};

function toListQuery(values: FilterValues, leadStatus: OfficialLeadStatus | 'all', page = 1, pageSize = 20): OfficialLeadListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    leadStatus,
    dateRange,
    page,
    pageSize,
  };
}

function renderTimeline(detail: OfficialLeadDetail) {
  return (
    <ol className="admin-lead-timeline">
      {detail.timeline.map((item) => (
        <li className="admin-lead-timeline-item" key={`${item.time}-${item.title}`}>
          <span className="admin-lead-timeline-marker" aria-hidden="true" />
          <Space orientation="vertical" size={3} className="admin-lead-timeline-body">
            <Text strong>{item.title}</Text>
            <Text type="secondary">{item.time}</Text>
            <Text>{item.remark}</Text>
          </Space>
        </li>
      ))}
    </ol>
  );
}

function OfficialLeadDetailPanel({ detail }: { detail: OfficialLeadDetail }) {
  return (
    <Space orientation="vertical" size={16} className="admin-detail-stack">
      <Card size="small" title="线索摘要">
        <Descriptions column={2} size="small">
          {'companyName' in detail ? <Descriptions.Item label="公司名称">{detail.companyName}</Descriptions.Item> : null}
          <Descriptions.Item label="联系人">{detail.contactName}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{detail.maskedMobile}</Descriptions.Item>
          <Descriptions.Item label="职位/职务">{detail.roleTitle}</Descriptions.Item>
          {'isSelfRegistered' in detail ? <Descriptions.Item label="是否本人求职">{detail.isSelfRegistered}</Descriptions.Item> : null}
          {'disabilityCategory' in detail ? <Descriptions.Item label="残障类别">{detail.disabilityCategory}</Descriptions.Item> : null}
          {'disabilityLevel' in detail ? <Descriptions.Item label="残障等级">{detail.disabilityLevel}</Descriptions.Item> : null}
          {'hasDisabilityCertificate' in detail ? <Descriptions.Item label="有无残疾证">{detail.hasDisabilityCertificate}</Descriptions.Item> : null}
          <Descriptions.Item label="线索来源">{officialLeadSourceLabelMap[detail.source]}</Descriptions.Item>
          <Descriptions.Item label="提交时间">{detail.submittedAt}</Descriptions.Item>
          <Descriptions.Item label="跟进状态">{officialLeadStatusLabelMap[detail.leadStatus]}</Descriptions.Item>
          <Descriptions.Item label="当前跟进人">{detail.currentStaff}</Descriptions.Item>
          {detail.leadStatus === 'completed' && detail.completionReason ? (
            <Descriptions.Item label="完单原因">
              {officialLeadCompletionReasonLabelMap[detail.completionReason]}
            </Descriptions.Item>
          ) : null}
          <Descriptions.Item label="最新备注" span={2}>{detail.latestRemark}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card size="small" title="处理记录">
        {renderTimeline(detail)}
      </Card>
    </Space>
  );
}

export function OfficialLeadsPage({
  title,
  emptyText,
  keywordPlaceholder,
  kind,
  api,
}: OfficialLeadsPageProps) {
  const [detail, setDetail] = useState<OfficialLeadDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionLead, setActionLead] = useState<OfficialLeadRow | OfficialLeadDetail | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isFollowupOpen, setIsFollowupOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState<OfficialLeadStatus | 'all'>('all');
  const [submittedQuery, setSubmittedQuery] = useState<OfficialLeadListQuery>({ leadStatus: 'all', page: 1, pageSize: 20 });
  const [listResult, setListResult] = useState<Awaited<ReturnType<typeof api.list>>>(() => ({
    rows: [],
    pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
    statusCounts: {
      pending_assignment: 0,
      pending_follow: 0,
      following: 0,
      completed: 0,
    },
  }));
  const [form] = Form.useForm<FilterValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const latestListRequestIdRef = useRef(0);

  const loadRows = useCallback(async (query: OfficialLeadListQuery) => {
    const requestId = latestListRequestIdRef.current + 1;
    latestListRequestIdRef.current = requestId;
    setIsLoading(true);
    try {
      const result = await api.list(query);
      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }
      setListResult(result);
      return true;
    } catch (error) {
      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }
      setListResult((current) => ({
        ...current,
        rows: [],
        pagination: { page: query.page, pageSize: query.pageSize, totalItems: 0, totalPages: 0 },
        statusCounts: {
          pending_assignment: 0,
          pending_follow: 0,
          following: 0,
          completed: 0,
        },
      }));
      messageApi.error('官网线索加载失败，请稍后重试');
      return true;
    } finally {
      if (requestId === latestListRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [api, messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadRows({ leadStatus: 'all', page: 1, pageSize: 20 }), 0);
    return () => window.clearTimeout(timer);
  }, [loadRows]);

  const openDetail = useCallback(async (row: OfficialLeadRow | OfficialLeadDetail) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    setDetail(null);
    try {
      setDetail(await api.detail(row.leadId));
    } catch {
      messageApi.error('线索详情加载失败，请稍后重试');
    } finally {
      setIsDetailLoading(false);
    }
  }, [api, messageApi]);

  const refreshAfterAction = async (updatedLead: OfficialLeadDetail) => {
    setDetail(updatedLead);
    await loadRows(submittedQuery);
  };

  const runAction = async (action: () => Promise<OfficialLeadDetail>, successMessage: string) => {
    if (isSubmitting) return null;
    setIsSubmitting(true);
    try {
      const updatedLead = await action();
      messageApi.success(successMessage);
      await refreshAfterAction(updatedLead);
      return updatedLead;
    } catch {
      messageApi.error('官网线索处理失败，请稍后重试');
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAssign = async (values: OfficialLeadAssignFormValues) => {
    if (!actionLead) return;
    const updatedLead = await runAction(() => api.assign({ leadId: actionLead.leadId, assignedTo: values.assignedTo }), '分配成功');
    if (updatedLead) {
      setIsAssignOpen(false);
      setActionLead(null);
    }
  };

  const submitFollowup = async (values: OfficialLeadFollowupFormValues) => {
    if (!actionLead) return;
    const updatedLead = await runAction(
      () =>
        api.followup({
          leadId: actionLead.leadId,
          note: values.note,
          nextFollowAt: values.nextFollowAt,
          contactTarget: kind === 'company_onboarding' ? 'enterprise' : 'jobseeker',
        }),
      '跟进已记录',
    );
    if (updatedLead) {
      setIsFollowupOpen(false);
      setActionLead(null);
    }
  };

  const submitComplete = async (values: OfficialLeadCompleteFormValues) => {
    if (!actionLead) return;
    const updatedLead = await runAction(() => api.complete({ leadId: actionLead.leadId, reason: values.reason }), '已完单');
    if (updatedLead) {
      setIsCompleteOpen(false);
      setActionLead(null);
    }
  };

  const columns = useMemo<ColumnsType<OfficialLeadRow>>(() => {
    const common = [
      {
        title: '联系人',
        dataIndex: 'contactName',
        width: 150,
        render: (contactName: string, row: OfficialLeadRow) => (
          <Space orientation="vertical" size={0}>
            <Text strong>{contactName}</Text>
            <Text type="secondary">{row.maskedMobile}</Text>
          </Space>
        ),
      },
    ];

    const business = title.includes('公司')
      ? [
          { title: '公司名称', dataIndex: 'companyName', width: 220 },
          { title: '职位/职务', dataIndex: 'roleTitle', width: 140 },
        ]
      : [
          { title: '是否本人求职', dataIndex: 'isSelfRegistered', width: 120 },
          { title: '残障类别', dataIndex: 'disabilityCategory', width: 130 },
          { title: '残障等级', dataIndex: 'disabilityLevel', width: 110 },
          { title: '有无残疾证', dataIndex: 'hasDisabilityCertificate', width: 120 },
        ];

    return [
      ...common,
      ...business,
      {
        title: '来源 / 提交时间',
        dataIndex: 'submittedAt',
        width: 180,
        render: (submittedAt: string, row: OfficialLeadRow) => (
          <Space orientation="vertical" size={0}>
            <Text>{officialLeadSourceLabelMap[row.source]}</Text>
            <Text type="secondary">{submittedAt}</Text>
          </Space>
        ),
      },
      {
        title: '跟进状态',
        dataIndex: 'leadStatus',
        width: 130,
        render: (status: OfficialLeadStatus) => <AdminStatusBadge {...officialLeadStatusMetaMap[status]} />,
      },
      {
        title: '当前跟进人',
        dataIndex: 'currentStaff',
        width: 140,
      },
      {
        title: '操作',
        key: 'action',
        width: 240,
        render: (_, row) => (
          <OfficialLeadsActionRow
            row={row}
            isSubmitting={isSubmitting}
            onView={openDetail}
            onAssign={(lead) => { setActionLead(lead); setIsAssignOpen(true); }}
            onFollowup={(lead) => { setActionLead(lead); setIsFollowupOpen(true); }}
            onComplete={(lead) => { setActionLead(lead); setIsCompleteOpen(true); }}
          />
        ),
      },
    ];
  }, [isSubmitting, openDetail, title]);

  return (
    <AdminPageShell>
      {contextHolder}
      <SearchCard formProps={{ form }}>
        <Form.Item label="关键词" name="keyword">
          <Input allowClear className="admin-list-search" placeholder={keywordPlaceholder} onPressEnter={() => {
            const nextQuery = toListQuery(form.getFieldsValue(), activeStatusTab, 1, submittedQuery.pageSize);
            setSubmittedQuery(nextQuery);
            void loadRows(nextQuery);
          }} />
        </Form.Item>
        <Form.Item label="提交时间" name="dateRange">
          <AdminTimeRangeFilter />
        </Form.Item>
        <Space.Compact className="admin-filter-actions">
          <Button type="primary" onClick={() => {
            const nextQuery = toListQuery(form.getFieldsValue(), activeStatusTab, 1, submittedQuery.pageSize);
            setSubmittedQuery(nextQuery);
            void loadRows(nextQuery);
          }}>
            查询
          </Button>
          <Button onClick={() => {
            form.resetFields();
            setActiveStatusTab('all');
            const nextQuery = { leadStatus: 'all' as const, page: 1, pageSize: submittedQuery.pageSize };
            setSubmittedQuery(nextQuery);
            void loadRows(nextQuery);
          }}>
            重置
          </Button>
        </Space.Compact>
      </SearchCard>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <Tabs
            activeKey={activeStatusTab}
            items={buildCountedAdminTabItems(
              [{ key: 'all', label: '全部' }, ...officialLeadStatuses.map((status) => ({ key: status, label: officialLeadStatusLabelMap[status] }))],
              {
                all: Object.values(listResult.statusCounts).reduce((total, count) => total + count, 0),
                ...listResult.statusCounts,
              },
            )}
            onChange={(key) => {
              const nextStatus = key as OfficialLeadStatus | 'all';
              setActiveStatusTab(nextStatus);
              const nextQuery = toListQuery(form.getFieldsValue(), nextStatus, 1, submittedQuery.pageSize);
              setSubmittedQuery(nextQuery);
              void loadRows(nextQuery);
            }}
          />
          <Button loading={isLoading} onClick={() => void loadRows(submittedQuery)}>重新拉取</Button>
        </div>
        <Table
          columns={columns}
          dataSource={listResult.rows}
          loading={isLoading}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} /> }}
          pagination={{
            current: listResult.pagination.page,
            pageSize: listResult.pagination.pageSize,
            total: listResult.pagination.totalItems,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={(pagination) => {
            const nextQuery = {
              ...submittedQuery,
              page: pagination.current ?? submittedQuery.page,
              pageSize: pagination.pageSize ?? submittedQuery.pageSize,
            };
            setSubmittedQuery(nextQuery);
            void loadRows(nextQuery);
          }}
          rowKey="leadId"
          scroll={{ x: title.includes('公司') ? 1180 : 1320 }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>
      <OfficialLeadsDetailDrawer
        detail={detail}
        isLoading={isDetailLoading}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        footerActions={detail ? (
          <OfficialLeadsActionRow
            row={detail}
            isSubmitting={isSubmitting}
            onView={() => undefined}
            onAssign={(lead) => {
              setActionLead(lead);
              setIsAssignOpen(true);
            }}
            onFollowup={(lead) => {
              setActionLead(lead);
              setIsFollowupOpen(true);
            }}
            onComplete={(lead) => {
              setActionLead(lead);
              setIsCompleteOpen(true);
            }}
          />
        ) : null}
      >
        {detail ? <OfficialLeadDetailPanel detail={detail} /> : null}
      </OfficialLeadsDetailDrawer>
      <OfficialLeadActionDialogs
        actionLead={actionLead as never}
        isAssignOpen={isAssignOpen}
        isFollowupOpen={isFollowupOpen}
        isCompleteOpen={isCompleteOpen}
        isSubmitting={isSubmitting}
        onAssignCancel={() => setIsAssignOpen(false)}
        onFollowupCancel={() => setIsFollowupOpen(false)}
        onCompleteCancel={() => setIsCompleteOpen(false)}
        onAssignSubmit={submitAssign}
        onFollowupSubmit={submitFollowup}
        onCompleteSubmit={submitComplete}
      />
    </AdminPageShell>
  );
}
