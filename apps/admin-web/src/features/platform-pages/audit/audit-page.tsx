'use client';

import { SafetyCertificateOutlined } from '@ant-design/icons';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { Button, Card, Empty, Form, Input, message, Modal, Space, Typography } from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusTabs } from '../shared/admin-tabs';
import { CompanyAuditLogDrawer } from './company-audit-log-drawer';
import { CompanyAuditTable } from './company-audit-table';
import {
  companyOnboardingTabs,
} from './audit.model';
import type { CompanyOnboardingReviewRow, CompanyOnboardingTabKey } from './audit.model';
import { CompanyOnboardingApiError, type CompanyOnboardingListQuery } from './company-onboarding-api';
import { useCompanyOnboardingAudit } from './use-company-onboarding-audit';

type RejectFormValues = {
  reason: string;
};

const { Text } = Typography;

const initialListQuery: CompanyOnboardingListQuery = {
  status: AuditStatus.PlatformPending,
  page: 1,
  pageSize: 20,
};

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
  const [messageApi, contextHolder] = message.useMessage();

  const activeTabKey: CompanyOnboardingTabKey = listQuery.status === AuditStatus.PlatformPending ? 'pending' : 'all';

  const getListErrorMessage = useCallback((error: unknown) => {
    if (error instanceof CompanyOnboardingApiError) {
      if (error.status === 404) {
        return '审核任务加载失败';
      }
      return '审核任务加载失败';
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
      return '操作失败';
    }

    return '操作失败';
  }, []);

  const refreshRows = useCallback(async (showMessage = true) => {
    setListErrorMessage(null);
    try {
      const applied = await loadRows(listQuery);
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
  }, [getListErrorMessage, listQuery, loadRows, messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshRows();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshRows]);

  useEffect(() => {
    if (isLogDrawerOpen && logErrorMessage) {
      messageApi.error(logErrorMessage);
    }
  }, [isLogDrawerOpen, logErrorMessage, messageApi]);

  const handleApproveCompany = async (company: CompanyOnboardingReviewRow) => {
    try {
      const approvedCompany = await approveCompany(company);

      messageApi.success(`${approvedCompany.companyShortName} 已通过`);
      await refreshRows();
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void refreshRows();
    }
  };

  const openApproveConfirm = (company: CompanyOnboardingReviewRow) => {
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
      void refreshRows(false);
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
          await refreshRows();
        }
      })
      .catch((error: unknown) => {
        if (error instanceof CompanyOnboardingApiError) {
          messageApi.error(getReviewErrorMessage(error));
          void refreshRows();
        }
        // 表单校验失败由 AntD 展示字段错误；这里吞掉 Promise reject，避免浏览器 console 误报。
      });
  };

  const handleTabChange = (key: string) => {
    setListQuery((current) => ({
      ...current,
      status: key === 'pending' ? AuditStatus.PlatformPending : undefined,
      page: 1,
    }));
    setSelectedRowKeys([]);
  };

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setListQuery((current) => ({
      ...current,
      page: pagination.current ?? current.page,
      pageSize: pagination.pageSize ?? current.pageSize,
    }));
    setSelectedRowKeys([]);
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <div className="admin-list-toolbar-top">
            <AdminStatusTabs
              activeKey={activeTabKey}
              ariaLabel="公司入驻审核状态"
              items={companyOnboardingTabs}
              onChange={handleTabChange}
              action={(
                <Space>
                  <Button loading={isLoading} onClick={() => void refreshRows()}>重新拉取</Button>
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
                    <Button onClick={() => void refreshRows()}>重新拉取</Button>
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
