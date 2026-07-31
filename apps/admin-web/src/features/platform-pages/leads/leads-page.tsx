'use client';

import { SearchOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  Select,
  Space,
  Table,
  Tabs,
  message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApplicationStatus,
  type EnterprisePublicTalentResumeDto,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminErrorToast } from '../../admin-error-toast';
import {
  buildAdminTabItems,
  buildCountedAdminTabItems,
  type AdminTabCountMap,
} from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { useAdminRbacVisibility } from '../shared/admin-rbac-visibility';
import { SearchCard } from '../shared/filter-card';
import {
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  applicationLeadResumeApi,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolApi,
} from './lead-pool-api';
import type {
  LeadPoolDetail,
  LeadPoolListQuery,
  LeadPoolRow,
  LeadPoolStatus,
} from './lead-pool-api';
import {
  LeadPoolActionDialogs,
  type LeadPoolAssignFormValues,
  type LeadPoolCompleteFormValues,
  type LeadPoolUnifiedFollowupFormValues,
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

export function LeadsPage() {
  const { status: permissionStatus, canAccess } = useAdminRbacVisibility();
  const [rows, setRows] = useState<LeadPoolRow[]>([]);
  const [detail, setDetail] = useState<LeadPoolDetail | null>(null);
  const [resume, setResume] = useState<EnterprisePublicTalentResumeDto | null>(null);
  const [listReadError, setListReadError] = useState<string | null>(null);
  const [detailReadError, setDetailReadError] = useState<string | null>(null);
  const [resumeReadError, setResumeReadError] = useState<string | null>(null);
  const [detailLeadId, setDetailLeadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<'resume' | 'records'>('resume');
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isResumeLoading, setIsResumeLoading] = useState(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionLead, setActionLead] = useState<
    LeadPoolRow | LeadPoolDetail | null
  >(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isFollowupOpen, setIsFollowupOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState<
    LeadPoolStatus | 'all'
  >('all');
  const [submittedQuery, setSubmittedQuery] =
    useState<LeadPoolListQuery>(initialLeadPoolQuery);
  const [tabCounts, setTabCounts] = useState<AdminTabCountMap<
    LeadPoolStatus | 'all'
  > | null>(null);
  const [form] = Form.useForm<LeadPoolFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const permissionSession = useMemo(
    () =>
      permissionStatus === 'ready'
        ? {
            permissions: Object.values(PlatformPermissionCode).filter(
              canAccess,
            ),
          }
        : null,
    [canAccess, permissionStatus],
  );
  const statusTabItems = useMemo(
    () =>
      tabCounts
        ? buildCountedAdminTabItems(leadStatusTabItems, tabCounts)
        : buildAdminTabItems(leadStatusTabItems),
    [tabCounts],
  );
  const listPagination = useMemo(
    () => ({
      page: submittedQuery.page ?? DEFAULT_PAGE,
      pageSize: submittedQuery.pageSize ?? DEFAULT_PAGE_SIZE,
      total: 0,
      totalItems: 0,
      totalPages: 0,
      hasMore: false,
    }),
    [submittedQuery.page, submittedQuery.pageSize],
  );
  const [pagination, setPagination] = useState(listPagination);

  const loadRows = useCallback(
    async (query: LeadPoolListQuery) => {
      setIsLoading(true);
      setListReadError(null);
      try {
        const result = await leadPoolApi.list(query);
        setRows(result.rows);
        setPagination(result.pagination);
        setTabCounts(result.statusCounts);
      } catch (error) {
        setRows([]);
        setTabCounts(null);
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
    },
    [messageApi],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows(initialLeadPoolQuery);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadRows]);

  const buildCurrentListQuery = useCallback(
    (
      leadStatus: LeadPoolStatus | 'all',
      page = DEFAULT_PAGE,
      pageSize = submittedQuery.pageSize ?? DEFAULT_PAGE_SIZE,
    ) => ({
      ...toListQuery(form.getFieldsValue(), leadStatus),
      page,
      pageSize,
    }),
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
      const errorMessage = getSafeLeadPoolReadErrorMessage(
        error,
        '详情刷新失败，请稍后重试',
      );
      setDetailReadError(errorMessage);
      messageApi.error(errorMessage);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openDetail = (row: LeadPoolRow) => {
    setIsDetailOpen(true);
    setActiveDetailTab('resume');
    setDetailLeadId(row.leadId);
    void loadDetail(row.leadId);
    void loadResume(row.leadId);
  };

  const loadResume = async (leadId: string) => {
    setIsResumeLoading(true);
    setResume(null);
    setResumeReadError(null);

    try {
      setResume(await applicationLeadResumeApi.get(leadId));
    } catch (error) {
      const errorMessage = getSafeLeadPoolReadErrorMessage(error, '简历详情加载失败，请稍后重试');
      setResumeReadError(errorMessage);
      messageApi.error(errorMessage);
    } finally {
      setIsResumeLoading(false);
    }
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

  const submitAssign = async (values: LeadPoolAssignFormValues) => {
    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
        leadPoolApi.assign({
          leadId: actionLead.leadId,
          assignedTo: values.assignedTo,
        }),
      '分配成功',
    );

    if (updatedLead) {
      setIsAssignOpen(false);
      setActionLead(null);
    }
  };

  const submitFollowup = async (values: LeadPoolUnifiedFollowupFormValues) => {
    if (!actionLead) {
      return;
    }

    const note = values.note?.trim();
    const isStatusChanged =
      values.applicationStatus !== actionLead.applicationStatus;
    const hasInterviewUpdate =
      values.applicationStatus === ApplicationStatus.InterviewInvited &&
      Boolean(
        values.interviewTime ||
        values.interviewMethod ||
        values.interviewAddress ||
        values.contactName ||
        values.contactMobile,
      );

    if (!isStatusChanged && !note && !hasInterviewUpdate) {
      messageApi.info('本次跟进无实质状态或内容变更，未保存。');
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
        leadPoolApi.unifiedFollowup({
          applicationId: actionLead.applicationId,
          contactTarget: values.contactTarget,
          ...(note ? { note } : {}),
          ...(isStatusChanged || hasInterviewUpdate
            ? { applicationStatus: values.applicationStatus }
            : {}),
          ...(hasInterviewUpdate
            ? {
                interviewInfo: {
                  ...(values.interviewTime
                    ? { interviewTime: values.interviewTime }
                    : {}),
                  ...(values.interviewMethod
                    ? { interviewMethod: values.interviewMethod }
                    : {}),
                  ...(values.interviewAddress
                    ? { interviewAddress: values.interviewAddress }
                    : {}),
                  ...(values.contactName
                    ? { contactName: values.contactName }
                    : {}),
                  ...(values.contactMobile
                    ? { contactMobile: values.contactMobile }
                    : {}),
                },
              }
            : {}),
        }),
      '跟进已保存',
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

  const renderLeadActions = (
    row: LeadPoolRow | LeadPoolDetail,
  ) => (
    <LeadPoolActionRenderer
      row={row}
      isSubmitting={isActionSubmitting}
      onView={(nextRow) => void openDetail(nextRow)}
      onAssign={openAssign}
      onUnifiedFollowup={openFollowup}
      onComplete={openComplete}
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
        gridLayout={{ columns: 4 }}
        rowClassName="admin-lead-filter-grid"
      >
        <Form.Item
          className="admin-lead-filter-item"
          label="求职者姓名/手机号"
          name="keyword"
        >
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="姓名或脱敏手机号"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item
          className="admin-lead-filter-item"
          label="公司名称"
          name="companyName"
        >
          <Input
            allowClear
            placeholder="输入公司名称"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item
          className="admin-lead-filter-item"
          label="职位名称"
          name="jobTitle"
        >
          <Input
            allowClear
            placeholder="输入职位名称"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item className="admin-lead-filter-item" label="城市" name="city">
          <Select options={cityOptions} />
        </Form.Item>
        <Form.Item
          className="admin-lead-filter-item"
          label="投递时间"
          name="dateRange"
        >
          <AdminTimeRangeFilter />
        </Form.Item>
        <Form.Item
          className="admin-lead-filter-item"
          label="SLA 提醒"
          name="slaStatus"
        >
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
      <AdminErrorToast content={listReadError} />
      <Card className="admin-page-fill">
        <Tabs
          activeKey={activeStatusTab}
          items={statusTabItems}
          onChange={handleStatusTabChange}
        />
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="暂无简历匹配线索"
              />
            ),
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
        resume={resume}
        isResumeLoading={isResumeLoading}
        resumeReadError={resumeReadError}
        activeTab={activeDetailTab}
        onActiveTabChange={setActiveDetailTab}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailLeadId(null);
          setDetailReadError(null);
          setResumeReadError(null);
          setResume(null);
          setActiveDetailTab('resume');
        }}
      />
      <LeadPoolActionDialogs
        actionLead={actionLead}
        isAssignOpen={isAssignOpen}
        isFollowupOpen={isFollowupOpen}
        isCompleteOpen={isCompleteOpen}
        isSubmitting={isActionSubmitting}
        onAssignCancel={() => setIsAssignOpen(false)}
        onFollowupCancel={() => setIsFollowupOpen(false)}
        onCompleteCancel={() => setIsCompleteOpen(false)}
        onAssignSubmit={(values) => void submitAssign(values)}
        onFollowupSubmit={(values) => void submitFollowup(values)}
        onCompleteSubmit={(values) => void submitComplete(values)}
      />
      <span
        hidden
        data-api-source={LEAD_POOL_API_SOURCE}
        data-search-trigger={LEAD_POOL_SEARCH_TRIGGER}
      />
    </AdminPageShell>
  );
}
