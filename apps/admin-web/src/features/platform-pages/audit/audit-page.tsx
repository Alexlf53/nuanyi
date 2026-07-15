'use client';

import { SafetyCertificateOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Input, message, Modal, Space, Typography } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusTabs } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import { SearchCard } from '../shared/filter-card';
import { CompanyAuditLogDrawer } from './company-audit-log-drawer';
import { CompanyAuditTable } from './company-audit-table';
import {
  companyOnboardingTabs,
  filterCompanyOnboardingRows,
  searchCompanyOnboardingRows,
} from './audit.model';
import type { CompanyOnboardingReviewRow, CompanyOnboardingTabKey } from './audit.model';
import { CompanyOnboardingApiError } from './company-onboarding-api';
import { useCompanyOnboardingAudit } from './use-company-onboarding-audit';

type RejectFormValues = {
  reason: string;
};

type CompanyOnboardingFilterDraft = {
  company: string;
  creditCode: string;
  contact: string;
  contactMethod: string;
};

const { Text } = Typography;

const emptyCompanyOnboardingFilterDraft: CompanyOnboardingFilterDraft = {
  company: '',
  creditCode: '',
  contact: '',
  contactMethod: '',
};

function buildCompanyOnboardingKeyword(draft: CompanyOnboardingFilterDraft) {
  return [draft.company, draft.creditCode, draft.contact, draft.contactMethod]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(' ');
}

export function AuditPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const {
    rows,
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
  const tabParam = searchParams.get('tab');
  const keywordParam = searchParams.get('keyword') ?? '';
  const startDateParam = searchParams.get('startDate');
  const endDateParam = searchParams.get('endDate');
  const activeTabKey: CompanyOnboardingTabKey = tabParam === 'all' ? 'all' : 'pending';
  const submittedDateRange = useMemo(
    () => (startDateParam && endDateParam ? [startDateParam, endDateParam] as [string, string] : null),
    [endDateParam, startDateParam],
  );
  const [draftFilters, setDraftFilters] = useState<CompanyOnboardingFilterDraft>({
    ...emptyCompanyOnboardingFilterDraft,
    company: keywordParam,
  });
  const [draftSubmittedDateRange, setDraftSubmittedDateRange] = useState<[string, string] | null>(submittedDateRange);
  const [dateRangePickerKey, setDateRangePickerKey] = useState(0);
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const tabFilteredRows = useMemo(
    () => filterCompanyOnboardingRows(rows, activeTabKey),
    [activeTabKey, rows],
  );
  const companyOnboardingTabItems = useMemo(
    () =>
      companyOnboardingTabs.map((tab) => ({
        ...tab,
        count: filterCompanyOnboardingRows(rows, tab.key).length,
      })),
    [rows],
  );
  const visibleRows = useMemo(
    () => searchCompanyOnboardingRows(tabFilteredRows, keywordParam, submittedDateRange),
    [keywordParam, submittedDateRange, tabFilteredRows],
  );
  const pendingCount = useMemo(
    () => filterCompanyOnboardingRows(rows, 'pending').length,
    [rows],
  );

  const replaceListQuery = useCallback(
    (nextQuery: {
      tab?: CompanyOnboardingTabKey;
      keyword?: string;
      submittedDateRange?: [string, string] | null;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      const nextTab = nextQuery.tab ?? activeTabKey;
      const nextKeyword = nextQuery.keyword ?? keywordParam;
      const nextDateRange = nextQuery.submittedDateRange === undefined
        ? submittedDateRange
        : nextQuery.submittedDateRange;

      params.set('tab', nextTab);

      if (nextKeyword.trim()) {
        params.set('keyword', nextKeyword.trim());
      } else {
        params.delete('keyword');
      }

      if (nextDateRange) {
        params.set('startDate', nextDateRange[0]);
        params.set('endDate', nextDateRange[1]);
      } else {
        params.delete('startDate');
        params.delete('endDate');
      }

      router.replace(`/audit/company-onboarding?${params.toString()}`, { scroll: false });
    },
    [activeTabKey, keywordParam, router, searchParams, submittedDateRange],
  );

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
      await loadRows();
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
      title: '确认通过企业入驻审核？',
      content: `通过后，企业「${company.companyShortName}」将回到列表继续处理已通过任务。`,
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
        messageApi.success(`已批量通过 ${approvedCount} 家企业`);
      } else {
        messageApi.warning(`已批量通过 ${approvedCount} 家企业，${failedCompanies.length} 家失败：${failedCompanies.join('、')}`);
      }
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void loadRows();
    }
  };

  const openBatchApproveConfirm = () => {
    if (selectedApprovableCount === 0) {
      return;
    }

    modalApi.confirm({
      title: '确认批量通过企业入驻审核？',
      content: `通过后，所选 ${selectedApprovableCount} 家企业将回到列表继续处理已通过任务。`,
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

  const handleSearch = () => {
    replaceListQuery({ keyword: buildCompanyOnboardingKeyword(draftFilters), submittedDateRange: draftSubmittedDateRange });
    setSelectedRowKeys([]);
  };

  const handleResetSearch = () => {
    setDraftFilters(emptyCompanyOnboardingFilterDraft);
    setDraftSubmittedDateRange(null);
    replaceListQuery({ keyword: '', submittedDateRange: null });
    setDateRangePickerKey((key) => key + 1);
    setSelectedRowKeys([]);
  };

  const handleTabChange = (key: string) => {
    replaceListQuery({ tab: key as CompanyOnboardingTabKey });
    setSelectedRowKeys([]);
    void refreshRows();
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <SearchCard rowClassName="admin-list-filter-row admin-company-onboarding-filter-row">
        <Form.Item label="企业名称/简称" className="admin-company-onboarding-filter-item">
          <Input
            allowClear
            className="admin-list-search admin-company-onboarding-filter-input"
            placeholder="输入企业名称或简称"
            value={draftFilters.company}
            onPressEnter={handleSearch}
            onChange={(event) => {
              setDraftFilters((draft) => ({ ...draft, company: event.target.value }));
              setSelectedRowKeys([]);
            }}
          />
        </Form.Item>
        <Form.Item label="统一社会信用代码" className="admin-company-onboarding-filter-item">
          <Input
            allowClear
            className="admin-list-search admin-company-onboarding-filter-input"
            placeholder="输入统一社会信用代码"
            value={draftFilters.creditCode}
            onPressEnter={handleSearch}
            onChange={(event) => {
              setDraftFilters((draft) => ({ ...draft, creditCode: event.target.value }));
              setSelectedRowKeys([]);
            }}
          />
        </Form.Item>
        <Form.Item label="招聘联系人" className="admin-company-onboarding-filter-item">
          <Input
            allowClear
            className="admin-list-search admin-company-onboarding-filter-input"
            placeholder="输入联系人姓名"
            value={draftFilters.contact}
            onPressEnter={handleSearch}
            onChange={(event) => {
              setDraftFilters((draft) => ({ ...draft, contact: event.target.value }));
              setSelectedRowKeys([]);
            }}
          />
        </Form.Item>
        <Form.Item label="手机号/微信/邮箱" className="admin-company-onboarding-filter-item">
          <Input
            allowClear
            className="admin-list-search admin-company-onboarding-filter-input"
            placeholder="输入手机号、微信或邮箱"
            value={draftFilters.contactMethod}
            onPressEnter={handleSearch}
            onChange={(event) => {
              setDraftFilters((draft) => ({ ...draft, contactMethod: event.target.value }));
              setSelectedRowKeys([]);
            }}
          />
        </Form.Item>
        <Form.Item label="提交时间" className="admin-company-onboarding-filter-item admin-company-onboarding-filter-date">
          <AdminTimeRangeFilter
            key={dateRangePickerKey}
            onChange={(_, dateStrings) => {
              const [startDate, endDate] = dateStrings;
              setDraftSubmittedDateRange(startDate && endDate ? [startDate, endDate] : null);
              setSelectedRowKeys([]);
            }}
          />
        </Form.Item>
        <Space.Compact className="admin-filter-actions">
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleResetSearch}>重置</Button>
        </Space.Compact>
      </SearchCard>
      <Card size="small" className="admin-page-fill">
        <Text type="secondary">
          当前展示 {visibleRows.length} 条企业入驻审核记录，待审核 {pendingCount} 条。
        </Text>
      </Card>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <div className="admin-list-toolbar-top">
            <AdminStatusTabs
              activeKey={activeTabKey}
              ariaLabel="企业入驻审核状态"
              items={companyOnboardingTabItems}
              onChange={handleTabChange}
              action={(
                <Button
                  icon={<SafetyCertificateOutlined />}
                  disabled={selectedApprovableCount === 0}
                  onClick={openBatchApproveConfirm}
                >
                  批量通过{selectedApprovableCount ? `（${selectedApprovableCount}）` : ''}
                </Button>
              )}
            />
          </div>
        </div>
        <CompanyAuditTable
          rows={visibleRows}
          loading={isLoading}
          selectedRowKeys={selectedRowKeys}
          onSelectRows={setSelectedRowKeys}
          onLog={(company) => {
            void viewCompanyLogs(company.key);
          }}
          onApprove={openApproveConfirm}
          onReject={(companyKey) => {
            rejectForm.resetFields();
            setRejectingCompany(rows.find((row) => row.key === companyKey) ?? null);
          }}
          emptyText={
            listErrorMessage ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Space direction="vertical" size={8}>
                    <Text type="secondary">审核任务加载失败，可重新拉取后再看企业审核主链路。</Text>
                    <Button onClick={() => void refreshRows()}>重新拉取</Button>
                  </Space>
                }
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前筛选下暂无企业入驻审核任务，可调整关键词或日期后重试。" />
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
        title="驳回企业入驻审核"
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
              placeholder="请说明企业资料需要补充或修正的原因，100 字以内"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
