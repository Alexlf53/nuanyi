'use client';

import { SafetyCertificateOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Input, message, Modal, Space, Typography } from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusTabs } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { SearchCard } from '../shared/filter-card';
import { CompanyAuditLogDrawer } from './company-audit-log-drawer';
import { CompanyAuditTable } from './company-audit-table';
import {
  companyOnboardingTabs,
} from './audit.model';
import type { CompanyOnboardingTabKey } from './audit.model';
import type { CompanyOnboardingListItem } from './company-onboarding-api';
import {
  CompanyOnboardingApiError,
  getSafeCompanyOnboardingAuditErrorMessage,
  type CompanyOnboardingListQuery,
} from './company-onboarding-api';
import { useCompanyOnboardingAudit } from './use-company-onboarding-audit';

type RejectFormValues = {
  reason: string;
};

type CompanyOnboardingFilterValues = {
  keyword?: string;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

const { Text } = Typography;

const PLATFORM_PENDING_STATUS: CompanyOnboardingListQuery['status'] = 'platform_pending';
const APPROVED_STATUS: CompanyOnboardingListQuery['status'] = 'approved';
const REJECTED_STATUS: CompanyOnboardingListQuery['status'] = 'rejected';

const tabStatus: Record<CompanyOnboardingTabKey, CompanyOnboardingListQuery['status'] | undefined> = {
  pending: PLATFORM_PENDING_STATUS,
  all: undefined,
  approved: APPROVED_STATUS,
  rejected: REJECTED_STATUS,
};

const initialListQuery: CompanyOnboardingListQuery = {
  status: PLATFORM_PENDING_STATUS,
  page: 1,
  pageSize: 20,
};

function toListQuery(
  values: CompanyOnboardingFilterValues,
  status: CompanyOnboardingListQuery['status'],
  pageSize: number,
): CompanyOnboardingListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    dateFrom: dateRange?.[0],
    dateTo: dateRange?.[1],
    status,
    page: 1,
    pageSize,
  };
}

export function AuditPage() {
  const [modalApi, modalContextHolder] = Modal.useModal();
  const {
    listData,
    selectedRowKeys,
    setSelectedRowKeys,
    rejectingCompany,
    setRejectingCompany,
    selectedLogDetail,
    logErrorMessage,
    isLogDrawerOpen,
    selectedApprovableCount,
    isLoading,
    isLogLoading,
    loadRows,
    viewCompanyLogs,
    changeLogPage,
    closeLogDrawer,
    approveCompany,
    batchApproveCompanies,
    rejectCompany,
  } = useCompanyOnboardingAudit();
  const [listQuery, setListQuery] = useState<CompanyOnboardingListQuery>(initialListQuery);
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [filterForm] = Form.useForm<CompanyOnboardingFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const activeTabKey: CompanyOnboardingTabKey = listQuery.status === PLATFORM_PENDING_STATUS
    ? 'pending'
    : listQuery.status === APPROVED_STATUS
      ? 'approved'
      : listQuery.status === REJECTED_STATUS
        ? 'rejected'
        : 'all';
  const tabItems = useMemo(() => companyOnboardingTabs.map((tab) => ({
    ...tab,
    count: tab.key === 'all'
      ? Object.values(listData.statusCounts).reduce((total, count) => total + count, 0)
      : tab.key === 'pending'
        ? listData.statusCounts.platform_pending
        : tab.key === 'approved'
          ? listData.statusCounts.approved
          : listData.statusCounts.rejected,
  })), [listData.statusCounts]);

  const getListErrorMessage = useCallback((error: unknown) => {
    if (error instanceof CompanyOnboardingApiError) {
      if (error.status === 404) {
        return '审核任务加载失败';
      }
      return getSafeCompanyOnboardingAuditErrorMessage(error, '审核任务加载失败');
    }

    return '审核任务加载失败';
  }, []);

  const getReviewErrorMessage = useCallback((error: unknown) => {
    if (error instanceof CompanyOnboardingApiError) {
      if (error.status === 400) {
        return '操作失败';
      }
      if (error.status === 404) {
        return '任务不存在';
      }
      if (error.status === 409) {
        return '状态已变化';
      }
      return getSafeCompanyOnboardingAuditErrorMessage(error, '操作失败');
    }

    return '操作失败';
  }, []);

  const refreshRows = useCallback(async (query: CompanyOnboardingListQuery, showMessage = true) => {
    setListErrorMessage(null);
    try {
      const applied = await loadRows(query);
      if (!applied) {
        return;
      }
    } catch (error: unknown) {
      const errorMessage = getListErrorMessage(error);

      setListErrorMessage(errorMessage);
      if (showMessage) {
        messageApi.error(errorMessage);
      }
    }
  }, [getListErrorMessage, loadRows, messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshRows(initialListQuery);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshRows]);

  useEffect(() => {
    if (isLogDrawerOpen && logErrorMessage) {
      messageApi.error(logErrorMessage);
    }
  }, [isLogDrawerOpen, logErrorMessage, messageApi]);

  const handleApproveCompany = async (company: CompanyOnboardingListItem) => {
    try {
      const approvedCompany = await approveCompany(company);

      messageApi.success(`${approvedCompany.companyShortName} 已通过`);
      await refreshRows(listQuery);
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void refreshRows(listQuery);
    }
  };

  const openApproveConfirm = (company: CompanyOnboardingListItem) => {
    modalApi.confirm({
      title: '确认通过公司入驻审核？',
      content: `通过后，公司「${company.companyShortName}」将回到列表继续处理已通过任务。`,
      okText: '通过',
      cancelText: '取消',
      centered: true,
      onOk: () => handleApproveCompany(company),
    });
  };

  const handleBatchApprove = async () => {
    try {
      const results = await batchApproveCompanies();
      const approvedCount = results.filter((result) => result.status === 'approved').length;
      const failedCompanies = results
        .filter((result) => result.status === 'failed')
        .map((result) => result.company.companyShortName);

      if (failedCompanies.length === 0) {
        messageApi.success(`已批量通过 ${approvedCount} 家公司`);
      } else {
        messageApi.warning(`已批量通过 ${approvedCount} 家公司，${failedCompanies.length} 家失败：${failedCompanies.join('、')}`);
      }
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void refreshRows(listQuery, false);
    }
  };

  const openBatchApproveConfirm = () => {
    if (selectedApprovableCount === 0) {
      return;
    }

    modalApi.confirm({
      title: '确认批量通过公司入驻审核？',
      content: `通过后，所选 ${selectedApprovableCount} 家公司将回到列表继续处理已通过任务。`,
      okText: '批量通过',
      cancelText: '取消',
      centered: true,
      onOk: handleBatchApprove,
    });
  };

  const handleRejectCompany = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        const rejectedCompany = await rejectCompany(values.reason);

        if (rejectedCompany) {
          messageApi.warning(`${rejectedCompany.companyShortName} 已驳回`);
          await refreshRows(listQuery);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof CompanyOnboardingApiError) {
          messageApi.error(getReviewErrorMessage(error));
          void refreshRows(listQuery);
        }
      });
  };

  const handleTabChange = (key: string) => {
    const tabKey = key as CompanyOnboardingTabKey;
    const nextQuery = {
      ...listQuery,
      status: tabStatus[tabKey],
      page: 1,
    };
    setListQuery(nextQuery);
    setSelectedRowKeys([]);
    void refreshRows(nextQuery);
  };

  const handleSearch = () => {
    const nextQuery = toListQuery(
      filterForm.getFieldsValue(),
      listQuery.status,
      listQuery.pageSize,
    );
    setListQuery(nextQuery);
    setSelectedRowKeys([]);
    void refreshRows(nextQuery);
  };

  const handleReset = () => {
    filterForm.resetFields();
    const nextQuery = { ...initialListQuery, pageSize: listQuery.pageSize };
    setListQuery(nextQuery);
    setSelectedRowKeys([]);
    void refreshRows(nextQuery);
  };

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const nextQuery = {
      ...listQuery,
      page: pagination.current ?? listQuery.page,
      pageSize: pagination.pageSize ?? listQuery.pageSize,
    };
    setListQuery(nextQuery);
    setSelectedRowKeys([]);
    void refreshRows(nextQuery);
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <SearchCard formProps={{ form: filterForm }} gridLayout={{ columns: 3 }}>
        <Form.Item label="关键词" name="keyword">
          <Input
            allowClear
            className="admin-list-search"
            placeholder="公司名称、简称或统一社会信用代码"
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Form.Item label="提交时间" name="dateRange">
          <AdminTimeRangeFilter />
        </Form.Item>
        <Space.Compact className="admin-filter-actions">
          <Button type="primary" onClick={handleSearch}>查询</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space.Compact>
      </SearchCard>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <div className="admin-list-toolbar-top">
            <AdminStatusTabs
              activeKey={activeTabKey}
              ariaLabel="公司入驻审核状态"
              items={tabItems}
              onChange={handleTabChange}
              action={(
                <Space>
                  <Button
                    icon={<SafetyCertificateOutlined />}
                    disabled={selectedApprovableCount === 0}
                    onClick={openBatchApproveConfirm}
                  >
                    批量通过{selectedApprovableCount ? `（${selectedApprovableCount}）` : ''}
                  </Button>
                </Space>
              )}
            />
          </div>
        </div>
        <CompanyAuditTable
          rows={listData.items}
          loading={isLoading}
          selectedRowKeys={selectedRowKeys}
          onSelectRows={setSelectedRowKeys}
          onLog={(company) => {
            void viewCompanyLogs(company.key);
          }}
          onApprove={openApproveConfirm}
          onReject={(companyKey) => {
            rejectForm.resetFields();
            setRejectingCompany(listData.items.find((row) => row.key === companyKey) ?? null);
          }}
          pagination={{
            current: listData.pagination.page,
            pageSize: listData.pagination.pageSize,
            total: listData.pagination.totalItems,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onPageChange={handleTableChange}
          emptyText={
            listErrorMessage ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Space direction="vertical" size={8}>
                    <Text type="secondary">审核任务加载失败，可重新拉取后再看公司审核主链路。</Text>
                    <Button onClick={() => void refreshRows(listQuery)}>重新拉取</Button>
                  </Space>
                }
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前状态下暂无公司入驻审核任务。" />
            )
          }
        />
      </Card>
      <CompanyAuditLogDrawer
        detail={selectedLogDetail}
        errorMessage={logErrorMessage}
        loading={isLogLoading}
        open={isLogDrawerOpen}
        onClose={closeLogDrawer}
        onPageChange={changeLogPage}
      />
      <Modal
        title="驳回公司入驻审核"
        open={Boolean(rejectingCompany)}
        okText="提交驳回"
        cancelText="取消"
        onCancel={() => setRejectingCompany(null)}
        onOk={handleRejectCompany}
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
            <Input.TextArea
              rows={4}
              maxLength={100}
              showCount
              placeholder="请说明公司资料需要补充或修正的原因，100 字以内"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
