'use client';

import { SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Empty, Form, Input, Select, Space, Table, Tabs, Typography, message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { buildCountedAdminTabItems, type AdminTabCountMap } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { useAdminRbacVisibility } from '../shared/admin-rbac-visibility';
import { SearchCard } from '../shared/filter-card';
import {
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolApi,
} from './lead-pool-api';
import type { LeadPoolDetail, LeadPoolListQuery, LeadPoolRow, LeadPoolStatus } from './lead-pool-api';
import {
  LeadPoolActionDialogs,
  type LeadPoolAssignFormValues,
  type LeadPoolCompleteFormValues,
  type LeadPoolFollowupFormValues,
  type LeadPoolOverrideStatusFormValues,
} from './lead-pool-action-dialogs';
import { LeadPoolActionRenderer } from './lead-pool-action-renderer';
import { LeadPoolDetailDrawer } from './lead-pool-detail-drawer';
import {
  buildLeadPoolColumns,
  cityOptions,
  initialLeadPoolQuery,
  leadStatusTabItems,
  slaStatusOptions,
  toListQuery,
  type LeadPoolFilterValues,
} from './lead-pool-page-config';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const { Text } = Typography;

function applyLeadPoolClientFilters(rows: LeadPoolRow[], query: LeadPoolListQuery) {
  if (query.slaStatus === 'overdue') {
    return rows.filter((row) => row.isResumeSlaOverdue);
  }

  return rows;
}

export function LeadsPage() {
  const { status: permissionStatus, canAccess } = useAdminRbacVisibility();
  const [rows, setRows] = useState<LeadPoolRow[]>([]);
  const [detail, setDetail] = useState<LeadPoolDetail | null>(null);
  const [listReadError, setListReadError] = useState<string | null>(null);
  const [detailReadError, setDetailReadError] = useState<string | null>(null);
  const [detailLeadId, setDetailLeadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionLead, setActionLead] = useState<LeadPoolRow | LeadPoolDetail | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isFollowupOpen, setIsFollowupOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [isOverrideStatusOpen, setIsOverrideStatusOpen] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState<LeadPoolStatus | 'all'>('all');
  const [submittedQuery, setSubmittedQuery] = useState<LeadPoolListQuery>(initialLeadPoolQuery);
  const [form] = Form.useForm<LeadPoolFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const permissionSession = useMemo(
    () => permissionStatus === 'ready'
      ? { permissions: Object.values(PlatformPermissionCode).filter(canAccess) }
      : null,
    [canAccess, permissionStatus],
  );
  const tabCounts = useMemo<AdminTabCountMap<LeadPoolStatus | 'all'>>(() => {
    const counts: AdminTabCountMap<LeadPoolStatus | 'all'> = { all: rows.length };

    rows.forEach((row) => {
      counts[row.leadStatus] = (counts[row.leadStatus] ?? 0) + 1;
    });

    return counts;
  }, [rows]);
  const listPagination = useMemo(() => ({
    page: submittedQuery.page ?? DEFAULT_PAGE,
    pageSize: submittedQuery.pageSize ?? DEFAULT_PAGE_SIZE,
    total: 0,
    totalItems: 0,
    totalPages: 0,
    hasMore: false,
  }), [submittedQuery.page, submittedQuery.pageSize]);
  const [pagination, setPagination] = useState(listPagination);

  const loadRows = useCallback(async (query: LeadPoolListQuery) => {
    setIsLoading(true);
    setListReadError(null);
    try {
      const result = await leadPoolApi.list(query);
      setRows(applyLeadPoolClientFilters(result.rows, query));
      setPagination(result.pagination);
    } catch (error) {
      setRows([]);
      setPagination({
        page: query.page ?? DEFAULT_PAGE,
        pageSize: query.pageSize ?? DEFAULT_PAGE_SIZE,
        total: 0,
        totalItems: 0,
        totalPages: 0,
        hasMore: false,
      });
      const errorMessage = getSafeLeadPoolReadErrorMessage(error);
      setListReadError(errorMessage);
      messageApi.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows(initialLeadPoolQuery);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadRows]);

  const buildCurrentListQuery = useCallback(
    (leadStatus: LeadPoolStatus | 'all', page = DEFAULT_PAGE, pageSize = submittedQuery.pageSize ?? DEFAULT_PAGE_SIZE) =>
      ({ ...toListQuery(form.getFieldsValue(), leadStatus), page, pageSize }),
    [form, submittedQuery.pageSize],
  );

  const loadDetail = async (leadId: string) => {
    setIsDetailLoading(true);
    setDetail(null);
    setDetailReadError(null);

    try {
      const nextDetail = await leadPoolApi.detail(leadId);
      setDetail(nextDetail);
    } catch (error) {
      const errorMessage = getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试');
      setDetailReadError(errorMessage);
      messageApi.error(errorMessage);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openDetail = (row: LeadPoolRow) => {
    setIsDetailOpen(true);
    setDetailLeadId(row.leadId);
    void loadDetail(row.leadId);
  };

  const refreshDetail = async (leadId: string) => {
    if (!isDetailOpen) {
      return;
    }

    await loadDetail(leadId);
  };

  const handleSearch = () => {
    const nextQuery = buildCurrentListQuery(activeStatusTab);
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleReset = () => {
    const nextQuery: LeadPoolListQuery = {
      ...initialLeadPoolQuery,
      page: DEFAULT_PAGE,
      pageSize: submittedQuery.pageSize ?? DEFAULT_PAGE_SIZE,
    };

    form.resetFields();
    form.setFieldsValue({ city: 'all', slaStatus: 'all', dateRange: null });
    setActiveStatusTab('all');
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleStatusTabChange = (key: string) => {
    const nextStatus = key as LeadPoolStatus | 'all';
    const nextQuery = buildCurrentListQuery(nextStatus);

    setActiveStatusTab(nextStatus);
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleTablePageChange = (page: number, pageSize: number) => {
    const nextQuery = buildCurrentListQuery(activeStatusTab, page, pageSize);

    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const refreshAfterAction = async (updatedLead: LeadPoolDetail) => {
    await loadRows(submittedQuery);
    await refreshDetail(updatedLead.leadId);
  };

  const retryListRead = () => {
    void loadRows(submittedQuery);
  };

  const retryDetailRead = () => {
    if (detailLeadId) {
      void loadDetail(detailLeadId);
    }
  };

  const runLeadAction = async (
    action: () => Promise<LeadPoolDetail>,
    successMessage: string,
  ) => {
    if (isActionSubmitting) {
      return null;
    }

    setIsActionSubmitting(true);
    try {
      const updatedLead = await action();
      messageApi.success(successMessage);
      await refreshAfterAction(updatedLead);
      return updatedLead;
    } catch (error) {
      messageApi.error(getSafeLeadPoolActionErrorMessage(error));
      return null;
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const openAssign = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    setIsAssignOpen(true);
  };

  const openFollowup = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    setIsFollowupOpen(true);
  };

  const openComplete = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    setIsCompleteOpen(true);
  };

  const openOverrideStatus = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    setIsOverrideStatusOpen(true);
  };

  const submitAssign = async (values: LeadPoolAssignFormValues) => {
    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () => leadPoolApi.assign({ leadId: actionLead.leadId, assignedTo: values.assignedTo }),
      '分配成功',
    );

    if (updatedLead) {
      setIsAssignOpen(false);
      setActionLead(null);
    }
  };

  const submitFollowup = async (values: LeadPoolFollowupFormValues) => {
    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
      leadPoolApi.followup({
        leadId: actionLead.leadId,
        contactTarget: values.contactTarget,
        note: values.note,
        nextFollowAt: values.nextFollowAt,
      }),
      '跟进已记录',
    );

    if (updatedLead) {
      setIsFollowupOpen(false);
      setActionLead(null);
    }
  };

  const submitComplete = async (values: LeadPoolCompleteFormValues) => {
    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
      leadPoolApi.complete({
        leadId: actionLead.leadId,
        reason: values.reason,
      }),
      '已完单',
    );

    if (updatedLead) {
      setIsCompleteOpen(false);
      setActionLead(null);
    }
  };

  const submitOverrideStatus = async (values: LeadPoolOverrideStatusFormValues) => {
    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
        leadPoolApi.overrideStatus({
          leadId: actionLead.leadId,
          applicationStatus: values.applicationStatus,
          contactTarget: values.contactTarget,
          note: values.note,
          interviewStatus: values.interviewStatus,
          interviewAt: values.interviewAt,
          interviewMode: values.interviewMode,
          interviewLocation: values.interviewLocation,
        }),
      '状态已更新',
    );

    if (updatedLead) {
      setIsOverrideStatusOpen(false);
      setActionLead(null);
    }
  };

  const renderLeadActions = (row: LeadPoolRow | LeadPoolDetail) => (
    <LeadPoolActionRenderer
      row={row}
      isSubmitting={isActionSubmitting}
      onView={(nextRow) => void openDetail(nextRow)}
      onAssign={openAssign}
      onFollowup={openFollowup}
      onComplete={openComplete}
      onOverrideStatus={openOverrideStatus}
      permissionSession={permissionSession}
    />
  );

  const columns = buildLeadPoolColumns(renderLeadActions);

  return (
    <AdminPageShell>
      {contextHolder}
      <SearchCard
        formClassName="admin-lead-filter-form"
        formProps={{ form, initialValues: { city: 'all', slaStatus: 'all' } }}
        rowClassName="admin-lead-filter-grid"
      >
        <Form.Item className="admin-lead-filter-item" label="求职者姓名/手机号" name="keyword">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="姓名或脱敏手机号"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="公司名称" name="companyName">
          <Input allowClear placeholder="输入公司名称" onPressEnter={handleSearch} />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="职位名称" name="jobTitle">
          <Input allowClear placeholder="输入职位名称" onPressEnter={handleSearch} />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="城市" name="city">
          <Select options={cityOptions} />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="投递时间" name="dateRange">
          <AdminTimeRangeFilter />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="SLA 提醒" name="slaStatus">
          <Select options={slaStatusOptions} />
        </Form.Item>
        <div className="admin-lead-filter-actions">
          <Space.Compact>
            <Button type="primary" onClick={handleSearch}>
              查询
            </Button>
            <Button onClick={handleReset}>重置</Button>
          </Space.Compact>
        </div>
      </SearchCard>
      {isLoading && rows.length === 0 && !listReadError ? (
        <AdminInlineLoadingState
          className="admin-page-alert"
          title="正在加载线索列表"
          description="保留当前筛选、标签页和表头，数据返回后会自动填充列表。"
        />
      ) : null}
      {listReadError ? (
        <Alert
          className="admin-page-alert"
          message={listReadError}
          type="error"
          showIcon
          action={<Button size="small" onClick={retryListRead}>重试</Button>}
        />
      ) : null}
      {submittedQuery.slaStatus === 'overdue' ? (
        <Alert
          className="admin-page-alert"
          message="SLA 提醒当前仅过滤本页结果；服务端总数与翻页仍以接口分页返回为准。"
          type="info"
          showIcon
        />
      ) : null}
      <Card className="admin-page-fill">
        <Space direction="vertical" size={4} style={{ width: '100%' }}>
          <Text type="secondary">Tab 角标为当前页统计；列表总数与翻页以服务端分页返回为准。</Text>
          <Text type="secondary">服务端共 {pagination.total} 条</Text>
        </Space>
        <Tabs
          activeKey={activeStatusTab}
          items={buildCountedAdminTabItems(leadStatusTabItems, tabCounts)}
          onChange={handleStatusTabChange}
        />
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无简历匹配线索" />,
          }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            onChange: handleTablePageChange,
          }}
          rowKey="leadId"
          scroll={{ x: LEAD_POOL_TABLE_SCROLL_X }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>

      <LeadPoolDetailDrawer
        detail={detail}
        isOpen={isDetailOpen}
        isLoading={isDetailLoading}
        readError={detailReadError}
        footerActions={detail ? renderLeadActions(detail) : null}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailLeadId(null);
          setDetailReadError(null);
        }}
        onRetry={retryDetailRead}
      />
      <LeadPoolActionDialogs
        actionLead={actionLead}
        isAssignOpen={isAssignOpen}
        isFollowupOpen={isFollowupOpen}
        isCompleteOpen={isCompleteOpen}
        isOverrideStatusOpen={isOverrideStatusOpen}
        isSubmitting={isActionSubmitting}
        onAssignCancel={() => setIsAssignOpen(false)}
        onFollowupCancel={() => setIsFollowupOpen(false)}
        onCompleteCancel={() => setIsCompleteOpen(false)}
        onOverrideStatusCancel={() => setIsOverrideStatusOpen(false)}
        onAssignSubmit={(values) => void submitAssign(values)}
        onFollowupSubmit={(values) => void submitFollowup(values)}
        onCompleteSubmit={(values) => void submitComplete(values)}
        onOverrideStatusSubmit={(values) => void submitOverrideStatus(values)}
      />
      <span hidden data-api-source={LEAD_POOL_API_SOURCE} data-search-trigger={LEAD_POOL_SEARCH_TRIGGER} />
    </AdminPageShell>
  );
}
