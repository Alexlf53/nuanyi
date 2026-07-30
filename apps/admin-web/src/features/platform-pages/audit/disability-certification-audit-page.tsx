'use client';

import { Button, Card, Drawer, Empty, Form, Input, Modal, Select, Space, Table, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useEffect, useRef, useState } from 'react';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AuditReviewFooter } from '../shared/audit-review-footer';
import { AdminCountedTabs } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { SearchCard } from '../shared/filter-card';
import { ReviewDetailSections } from '../shared/review-detail-display';
import { ReviewLogDrawer, type ReviewLogDrawerDetail } from '../shared/review-log-drawer';
import {
  buildDisabilityCertificationDetailSections,
  renderDisabilityCertificationAuditStatus,
} from './disability-certification-audit-display';
import {
  DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditTabs,
  disabilityCertificationCategoryFilterOptions,
  disabilityCertificationLevelFilterOptions,
  getSafeDisabilityCertificationAuditErrorMessage,
  getDisabilityCertificationReviewActionState,
  canSelectDisabilityCertificationForBatchApprove,
  type DisabilityCertificationAuditDetail,
  type DisabilityCertificationAuditListResult,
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

type RejectFormValues = {
  reason: string;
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
    page: 1,
    pageSize: 20,
  };
}

const defaultListQuery: DisabilityCertificationAuditListQuery = {
  status: 'pending',
  page: 1,
  pageSize: 20,
};

const defaultListResult: DisabilityCertificationAuditListResult = {
  rows: [],
  pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
  tabCounts: {},
};

export function DisabilityCertificationAuditPage() {
  const [listResult, setListResult] = useState<DisabilityCertificationAuditListResult>(defaultListResult);
  const [activeTabKey, setActiveTabKey] = useState<DisabilityCertificationAuditTabKey>('pending');
  const [isLoading, setIsLoading] = useState(false);
  const [detail, setDetail] = useState<DisabilityCertificationAuditDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [reviewingCertificationId, setReviewingCertificationId] = useState<string | null>(null);
  const [selectedCertificationIds, setSelectedCertificationIds] = useState<string[]>([]);
  const [isBatchApproving, setIsBatchApproving] = useState(false);
  const [rejectingRow, setRejectingRow] = useState<DisabilityCertificationAuditRow | DisabilityCertificationAuditDetail | null>(null);
  const [logDetail, setLogDetail] = useState<ReviewLogDrawerDetail | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isLogLoading, setIsLogLoading] = useState(false);
  const [logErrorMessage, setLogErrorMessage] = useState<string | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState<DisabilityCertificationAuditListQuery>(defaultListQuery);
  const [form] = Form.useForm<DisabilityCertificationFilterValues>();
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const latestListRequestIdRef = useRef(0);

  const loadRows = async (query: DisabilityCertificationAuditListQuery) => {
    const requestId = latestListRequestIdRef.current + 1;
    latestListRequestIdRef.current = requestId;
    setIsLoading(true);
    try {
      const result = await disabilityCertificationAuditApi.list(query);
      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }

      setListResult(result);
      setSelectedCertificationIds([]);
      return true;
    } catch (error) {
      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }

      setListResult({
        rows: [],
        pagination: { page: query.page, pageSize: query.pageSize, totalItems: 0, totalPages: 0 },
        tabCounts: {},
      });
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error));
      return true;
    } finally {
      if (requestId === latestListRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows(defaultListQuery);
    }, 0);

    return () => window.clearTimeout(timer);
    // 首屏只拉一次真实 API adapter；筛选提交由查询/重置/Tab 切换显式触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (key: string) => {
    const nextTab = key as DisabilityCertificationAuditTabKey;
    const nextQuery = { ...submittedQuery, status: nextTab, page: 1 };

    setActiveTabKey(nextTab);
    setSelectedCertificationIds([]);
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
    const nextQuery: DisabilityCertificationAuditListQuery = defaultListQuery;

    form.resetFields();
    form.setFieldsValue({ dateRange: null });
    setActiveTabKey('pending');
    setSelectedCertificationIds([]);
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextQuery = {
      ...submittedQuery,
      page: pagination.current ?? submittedQuery.page,
      pageSize: pagination.pageSize ?? submittedQuery.pageSize,
    };

    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const refreshAfterReview = async (updatedDetail: DisabilityCertificationAuditDetail) => {
    if (detail?.key === updatedDetail.key) {
      setDetail(updatedDetail);
    }

    await loadRows(submittedQuery);

    if (isLogOpen) {
      try {
        setLogDetail(await disabilityCertificationAuditApi.logDetail(updatedDetail.key));
      } catch {
        setLogErrorMessage('审核日志刷新失败，请稍后重试');
      }
    }
  };

  const closeAfterReview = () => {
    setIsDetailOpen(false);
    setRejectingRow(null);
    rejectForm.resetFields();
  };

  const runReviewAction = async (
    row: DisabilityCertificationAuditRow | DisabilityCertificationAuditDetail,
    action: DisabilityCertificationAuditReviewAction,
    rejectReason?: string,
  ) => {
    if (getDisabilityCertificationReviewActionState(row, reviewingCertificationId).disabled) {
      return;
    }

    setReviewingCertificationId(row.key);
    try {
      const updatedDetail = action === 'approve'
        ? await disabilityCertificationAuditApi.approve(row.key)
        : await disabilityCertificationAuditApi.reject(row.key, rejectReason ?? '');

      messageApi.success(action === 'approve' ? '已通过，可回列表继续处理下一条' : '已驳回，可回列表继续处理下一条');
      await refreshAfterReview(updatedDetail);
      closeAfterReview();
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '审核操作失败，请稍后重试'));
    } finally {
      setReviewingCertificationId(null);
    }
  };

  const openApproveConfirm = (row: DisabilityCertificationAuditRow | DisabilityCertificationAuditDetail) => {
    modalApi.confirm({
      title: '确认通过残疾人认证审核？',
      content: `通过后，${row.applicantName} 将回到列表继续处理下一条认证。`,
      okText: '审核通过',
      cancelText: '取消',
      centered: true,
      okButtonProps: {
        loading: reviewingCertificationId === row.key,
      },
      onOk: () => runReviewAction(row, 'approve'),
    });
  };

  const selectedCertificationsForBatchApprove = listResult.rows.filter(
    (row) => selectedCertificationIds.includes(row.key) && canSelectDisabilityCertificationForBatchApprove(row),
  );

  const handleBatchApprove = async () => {
    const taskIds = selectedCertificationsForBatchApprove.map((row) => row.key);

    if (!taskIds.length || isBatchApproving) {
      return;
    }

    setIsBatchApproving(true);
    try {
      const result = await disabilityCertificationAuditApi.batchApprove(taskIds);
      const succeeded = result.items.filter((item) => item.success);
      const failed = result.items.filter((item) => !item.success);

      if (failed.length) {
        messageApi.warning(`批量通过完成：成功 ${succeeded.length} 条，失败 ${failed.length} 条。`);
      } else {
        messageApi.success(`已批量通过 ${succeeded.length} 条认证。`);
      }

      setSelectedCertificationIds([]);
      await loadRows(submittedQuery);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '批量审核操作失败，请稍后重试'));
    } finally {
      setIsBatchApproving(false);
    }
  };

  const openBatchApproveConfirm = () => {
    if (!selectedCertificationsForBatchApprove.length) {
      return;
    }

    modalApi.confirm({
      title: '确认批量通过残障认证审核？',
      content: `通过后，所选 ${selectedCertificationsForBatchApprove.length} 条认证将完成审核。`,
      okText: '批量通过',
      cancelText: '取消',
      centered: true,
      onOk: handleBatchApprove,
    });
  };

  const handleReject = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        if (!rejectingRow) {
          return;
        }

        await runReviewAction(rejectingRow, 'reject', values.reason);
      })
      .catch(() => undefined);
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
    setLogErrorMessage(null);
    setIsLogLoading(true);

    try {
      const nextDetail = await disabilityCertificationAuditApi.logDetail(row.key);
      setLogDetail(nextDetail);
    } catch (error) {
      const safeMessage = getSafeDisabilityCertificationAuditErrorMessage(error, '审核日志加载失败，请稍后重试');
      setLogErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setIsLogLoading(false);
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
    { title: '残障类别', dataIndex: 'disabilityCategory', width: 130 },
    {
      title: '残障等级',
      dataIndex: 'disabilityLevel',
      width: 130,
    },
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
      fixed: 'right',
      width: 220,
      render: (_, row) => {
        const actionState = getDisabilityCertificationReviewActionState(row, reviewingCertificationId);

        return (
          <AdminTableActionRow>
            <AdminTableActionButton onClick={() => void openDetail(row)}>
              查看
            </AdminTableActionButton>
            <AdminTableActionButton onClick={() => void openLog(row)}>
              日志
            </AdminTableActionButton>
            <AdminTableActionButton
              disabled={actionState.disabled}
              loading={actionState.loading}
              onClick={() => openApproveConfirm(row)}
            >
              通过
            </AdminTableActionButton>
            <AdminTableActionButton
              danger
              disabled={actionState.disabled}
              onClick={() => {
                rejectForm.resetFields();
                setRejectingRow(row);
              }}
            >
              驳回
            </AdminTableActionButton>
          </AdminTableActionRow>
        );
      },
    },
  ];
  const detailActionState = getDisabilityCertificationReviewActionState(detail, reviewingCertificationId);

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <SearchCard formProps={{ form }} gridLayout={{ columns: 5 }}>
        <Form.Item label="姓名/手机号/证件号" name="keyword">
          <Input
            allowClear
            className="admin-list-search"
            placeholder="输入姓名或脱敏信息"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item label="残障类别" name="disabilityCategory">
          <Select
            allowClear
            placeholder="全部类别"
            options={disabilityCertificationCategoryFilterOptions}
          />
        </Form.Item>
        <Form.Item label="残障等级" name="disabilityLevel">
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
      </SearchCard>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <div className="admin-list-toolbar-top">
            <AdminCountedTabs
              activeKey={activeTabKey}
              counts={listResult.tabCounts}
              items={disabilityCertificationAuditTabs}
              onChange={handleTabChange}
            />
            <Button
              disabled={isBatchApproving || selectedCertificationsForBatchApprove.length === 0}
              loading={isBatchApproving}
              onClick={openBatchApproveConfirm}
            >
              批量通过{selectedCertificationsForBatchApprove.length ? `（${selectedCertificationsForBatchApprove.length}）` : ''}
            </Button>
          </div>
        </div>
        <Table
          rowSelection={{
            selectedRowKeys: selectedCertificationIds,
            onChange: (keys) => setSelectedCertificationIds(keys.map(String)),
            getCheckboxProps: (row) => ({
              disabled: isBatchApproving || !canSelectDisabilityCertificationForBatchApprove(row),
            }),
          }}
          columns={columns}
          dataSource={listResult.rows}
          loading={isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无残疾人认证审核记录" />,
          }}
          pagination={{
            current: listResult.pagination.page,
            pageSize: listResult.pagination.pageSize,
            total: listResult.pagination.totalItems,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={handleTableChange}
          rowKey="key"
          scroll={{ x: DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>

      <Drawer
        title="残障认证审核详情"
        open={isDetailOpen}
        size="large"
        rootClassName="admin-review-detail-drawer"
        footer={
          <AuditReviewFooter
            actions={[
              {
                key: 'approve',
                label: '审核通过',
                type: 'primary',
                disabled: detailActionState.disabled,
                loading: detailActionState.loading,
                onClick: () => detail ? openApproveConfirm(detail) : undefined,
              },
              {
                key: 'reject',
                label: '审核驳回',
                danger: true,
                disabled: detailActionState.disabled,
                loading: detailActionState.loading,
                onClick: () => {
                  rejectForm.resetFields();
                  setRejectingRow(detail);
                },
              },
            ]}
          />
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
        emptyLogsDescription="暂无审核日志"
        errorMessage={logErrorMessage}
        loading={isLogLoading}
        onPageChange={() => undefined}
        detail={logDetail}
      />
      <Modal
        title="驳回残疾人认证审核"
        open={Boolean(rejectingRow)}
        okText="提交驳回"
        cancelText="取消"
        confirmLoading={rejectingRow ? reviewingCertificationId === rejectingRow.key : false}
        onCancel={() => setRejectingRow(null)}
        onOk={handleReject}
      >
        <Form form={rejectForm} layout="vertical" className="admin-reject-form">
          <Form.Item
            label="驳回原因"
            name="reason"
            rules={[
              { required: true, message: '请填写驳回原因' },
              { max: 100, message: '驳回原因不能超过 100 字' },
            ]}
          >
            <Input.TextArea rows={4} maxLength={100} showCount placeholder="请填写 100 字以内的驳回原因" />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
