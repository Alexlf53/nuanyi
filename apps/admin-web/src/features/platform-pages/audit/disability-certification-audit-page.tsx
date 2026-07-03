'use client';

import { Button, Card, Drawer, Empty, Form, Input, Select, Space, Table, Tabs, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useState } from 'react';
import { AdminTableActionRow } from '../shared/admin-table-action-row';
import { AdminPageShell } from '../shared/admin-page-shell';
import { buildAdminTabItems, withAdminTabCounts, type AdminTabCountMap } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { ReviewDetailSections } from '../shared/review-detail-display';
import { ReviewLogDrawer } from '../shared/review-log-drawer';
import {
  buildDisabilityCertificationDetailSections,
  buildDisabilityCertificationLogDetail,
  renderDisabilityCertificationAuditStatus,
} from './disability-certification-audit-display';
import {
  DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X,
  buildDisabilityCertificationAuditTabCounts,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditTabs,
  disabilityCertificationCategoryFilterOptions,
  disabilityCertificationLevelFilterOptions,
  getSafeDisabilityCertificationAuditErrorMessage,
  getDisabilityCertificationReviewActionState,
  type DisabilityCertificationAuditDetail,
  type DisabilityCertificationAuditListQuery,
  type DisabilityCertificationAuditReviewAction,
  type DisabilityCertificationAuditRow,
  type DisabilityCertificationAuditTabKey,
} from './disability-certification-audit-api';

const { Text } = Typography;

type DisabilityCertificationFilterValues = {
  keyword?: string;
  disabilityCategory?: string;
  disabilityLevel?: string;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

function toListQuery(values: DisabilityCertificationFilterValues): DisabilityCertificationAuditListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    disabilityCategory: values.disabilityCategory,
    disabilityLevel: values.disabilityLevel,
    dateRange,
  };
}

export function DisabilityCertificationAuditPage() {
  const [rows, setRows] = useState<DisabilityCertificationAuditRow[]>([]);
  const [activeTabKey, setActiveTabKey] = useState<DisabilityCertificationAuditTabKey>('pending');
  const [tabCounts, setTabCounts] = useState<AdminTabCountMap<DisabilityCertificationAuditTabKey>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [detail, setDetail] = useState<DisabilityCertificationAuditDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [reviewingCertificationId, setReviewingCertificationId] = useState<string | null>(null);
  const [logDetail, setLogDetail] = useState<DisabilityCertificationAuditDetail | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState<DisabilityCertificationAuditListQuery>({ status: 'pending' });
  const [form] = Form.useForm<DisabilityCertificationFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadRows = async (query: DisabilityCertificationAuditListQuery = submittedQuery) => {
    setIsLoading(true);
    try {
      const nextRows = await disabilityCertificationAuditApi.list(query);
      setRows(nextRows);
    } catch (error) {
      setRows([]);
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTabCounts = async () => {
    const allRows = await disabilityCertificationAuditApi.list({ status: 'all' });

    setTabCounts(buildDisabilityCertificationAuditTabCounts(allRows));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows();
      void refreshTabCounts();
    }, 0);

    return () => window.clearTimeout(timer);
    // 首屏只拉一次页面壳 mock adapter；筛选提交由查询/重置/Tab 切换显式触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (key: string) => {
    const nextTab = key as DisabilityCertificationAuditTabKey;
    const nextQuery = { ...submittedQuery, status: nextTab };

    setActiveTabKey(nextTab);
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleSearch = () => {
    const nextQuery = toListQuery(form.getFieldsValue());

    nextQuery.status = activeTabKey;
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleReset = () => {
    const nextQuery: DisabilityCertificationAuditListQuery = { status: 'pending' };

    form.resetFields();
    form.setFieldsValue({ dateRange: null });
    setActiveTabKey('pending');
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const refreshAfterReview = async (updatedDetail: DisabilityCertificationAuditDetail) => {
    if (detail?.key === updatedDetail.key) {
      setDetail(updatedDetail);
    }

    await loadRows(submittedQuery);
    await refreshTabCounts();
  };

  const runReviewAction = async (
    row: DisabilityCertificationAuditRow | DisabilityCertificationAuditDetail,
    action: DisabilityCertificationAuditReviewAction,
  ) => {
    if (getDisabilityCertificationReviewActionState(row, reviewingCertificationId).disabled) {
      return;
    }

    setReviewingCertificationId(row.key);
    try {
      const updatedDetail = action === 'approve'
        ? await disabilityCertificationAuditApi.approve(row.key)
        : await disabilityCertificationAuditApi.reject(row.key);

      messageApi.success(action === 'approve' ? '已通过' : '已驳回');
      await refreshAfterReview(updatedDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '审核操作失败，请稍后重试'));
    } finally {
      setReviewingCertificationId(null);
    }
  };

  const openDetail = async (row: DisabilityCertificationAuditRow) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    setDetail(null);

    try {
      const nextDetail = await disabilityCertificationAuditApi.detail(row.key);
      setDetail(nextDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '认证详情加载失败，请稍后重试'));
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openLog = async (row: DisabilityCertificationAuditRow) => {
    setIsLogOpen(true);
    setLogDetail(null);

    try {
      const nextDetail = await disabilityCertificationAuditApi.detail(row.key);
      setLogDetail(nextDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '审核日志加载失败，请稍后重试'));
    }
  };

  const columns: ColumnsType<DisabilityCertificationAuditRow> = [
    {
      title: '认证人',
      dataIndex: 'applicantName',
      width: 160,
      render: (applicantName: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text strong>{applicantName}</Text>
          <Text type="secondary">{row.maskedMobile}</Text>
        </Space>
      ),
    },
    { title: '证件号', dataIndex: 'maskedCertificateNumber', width: 190 },
    { title: '残疾类别', dataIndex: 'disabilityCategory', width: 130 },
    { title: '残疾等级', dataIndex: 'disabilityLevel', width: 110 },
    { title: '证件有效期', dataIndex: 'certificateValidUntil', width: 140 },
    { title: '提交时间', dataIndex: 'submittedAt', width: 170 },
    {
      title: '审核状态',
      dataIndex: 'status',
      width: 130,
      render: renderDisabilityCertificationAuditStatus,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, row) => {
        const actionState = getDisabilityCertificationReviewActionState(row, reviewingCertificationId);

        return (
          <AdminTableActionRow>
            <Button type="link" onClick={() => void openDetail(row)}>
              查看
            </Button>
            <Button type="link" onClick={() => void openLog(row)}>
              日志
            </Button>
            <Button
              type="link"
              disabled={actionState.disabled}
              loading={actionState.loading}
              onClick={() => void runReviewAction(row, 'approve')}
            >
              通过
            </Button>
            <Button
              danger
              type="link"
              disabled={actionState.disabled}
              onClick={() => void runReviewAction(row, 'reject')}
            >
              驳回
            </Button>
          </AdminTableActionRow>
        );
      },
    },
  ];
  const detailActionState = getDisabilityCertificationReviewActionState(detail, reviewingCertificationId);

  return (
    <AdminPageShell>
      {contextHolder}
      <Card className="admin-filter-section-card">
        <Form
          form={form}
          layout="vertical"
        >
          <div className="admin-list-filter-row">
            <Form.Item label="姓名/手机号/证件号" name="keyword">
              <Input
                allowClear
                className="admin-list-search"
                placeholder="输入姓名或脱敏信息"
                onPressEnter={handleSearch}
              />
            </Form.Item>
            <Form.Item label="残疾类别" name="disabilityCategory">
              <Select
                allowClear
                placeholder="全部类别"
                options={disabilityCertificationCategoryFilterOptions}
              />
            </Form.Item>
            <Form.Item label="残疾等级" name="disabilityLevel">
              <Select
                allowClear
                placeholder="全部等级"
                options={disabilityCertificationLevelFilterOptions}
              />
            </Form.Item>
            <Form.Item label="提交时间" name="dateRange">
              <AdminTimeRangeFilter />
            </Form.Item>
            <Space.Compact className="admin-filter-actions">
              <Button type="primary" onClick={handleSearch}>
                查询
              </Button>
              <Button onClick={handleReset}>
                重置
              </Button>
            </Space.Compact>
          </div>
        </Form>
      </Card>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <Tabs
            activeKey={activeTabKey}
            items={buildAdminTabItems(withAdminTabCounts(disabilityCertificationAuditTabs, tabCounts))}
            onChange={handleTabChange}
          />
        </div>
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无残疾证审核记录" />,
          }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          rowKey="key"
          scroll={{ x: DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>

      <Drawer
        title="残疾证审核详情"
        open={isDetailOpen}
        size="large"
        rootClassName="admin-review-detail-drawer"
        footer={
          <Space className="admin-detail-footer">
            <Button
              type="primary"
              disabled={detailActionState.disabled}
              loading={detailActionState.loading}
              onClick={() => detail ? void runReviewAction(detail, 'approve') : undefined}
            >
              通过
            </Button>
            <Button
              danger
              disabled={detailActionState.disabled}
              onClick={() => detail ? void runReviewAction(detail, 'reject') : undefined}
            >
              驳回
            </Button>
          </Space>
        }
        extra={detail ? renderDisabilityCertificationAuditStatus(detail.status) : null}
        onClose={() => setIsDetailOpen(false)}
      >
        {isDetailLoading ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="正在加载认证详情" />
        ) : detail ? (
          <ReviewDetailSections sections={buildDisabilityCertificationDetailSections(detail)} cardSize="small" />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择认证记录查看详情" />
        )}
      </Drawer>

      <ReviewLogDrawer
        title="残疾证审核日志"
        open={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        profileTitle="认证人资料"
        logAriaLabel="残疾证审核日志列表"
        emptyDetailDescription="请选择认证记录查看审核日志"
        emptyLogsDescription="暂无审核日志，待 API 接入"
        onPageChange={() => undefined}
        detail={logDetail ? buildDisabilityCertificationLogDetail(logDetail) : null}
      />

      <span
        hidden
        data-audit-source={DISABILITY_CERTIFICATION_AUDIT_SOURCE}
        data-audit-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.auditType}
        data-list-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.listEndpoint}
        data-detail-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.detailEndpoint}
        data-logs-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.logsEndpoint}
        data-review-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.reviewEndpoint}
        data-material-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.materialAccess}
        data-rbac-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.rbac}
      />
    </AdminPageShell>
  );
}
