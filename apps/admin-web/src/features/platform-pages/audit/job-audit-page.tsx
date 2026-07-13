'use client';

import { Button, Card, Drawer, Empty, Form, Input, Modal, Space, Spin, Typography, message } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AuditReviewFooter } from '../shared/audit-review-footer';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminCountedTabs, type AdminTabCountMap } from '../shared/admin-tabs';
import { SearchCard } from '../shared/filter-card';
import {
  ReviewDetailSections,
  ReviewDetailTags,
  ReviewDetailText,
  renderReviewDetailEmpty,
  type ReviewDetailSection,
} from '../shared/review-detail-display';
import { JobAuditLogDrawer } from './job-audit-log-drawer';
import { JobAuditTable } from './job-audit-table';
import {
  JobAuditApiError,
  canApproveJob,
  canRejectJob,
  jobAuditApi,
  jobAuditStatusMetaMap,
  jobListingStatusLabelMap,
} from './job-audit-api';
import type { JobAuditDetail, JobAuditLogDetail, JobAuditRow, JobAuditTabKey } from './job-audit-api';

type RejectFormValues = {
  reason: string;
};

type JobDetailField = {
  key: keyof JobAuditDetail | 'workCityDisplay';
  label: string;
  span?: 2;
  type?: 'tags' | 'optional';
};

type JobDetailSection = {
  title: string;
  fields: JobDetailField[];
};

export const jobAuditTabs: Array<{ key: JobAuditTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
];

export const JOB_AUDIT_DEFAULT_TAB: JobAuditTabKey = 'pending';
export const JOB_AUDIT_SEARCH_TRIGGER = 'submit' as const;

const jobDetailSections: JobDetailSection[] = [
  {
    title: '审核信息',
    fields: [
      { key: 'auditStatus', label: '审核状态' },
      { key: 'riskResult', label: '风控结果', span: 2 },
      { key: 'listingStatus', label: '上架状态' },
      { key: 'submittedAt', label: '提交时间' },
      { key: 'latestUpdatedAt', label: '最近更新' },
      { key: 'rejectReason', label: '驳回原因', span: 2, type: 'optional' },
    ],
  },
  {
    title: '职位基础信息',
    fields: [
      { key: 'companyName', label: '企业名称' },
      { key: 'jobTitle', label: '职位名称' },
      { key: 'jobId', label: '职位编号' },
      { key: 'experienceRequirement', label: '经验要求' },
      { key: 'educationRequirement', label: '学历要求' },
      { key: 'salaryNegotiable', label: '是否薪资面议' },
      { key: 'salaryMin', label: '最低薪资' },
      { key: 'salaryMax', label: '最高薪资' },
    ],
  },
  {
    title: '地址信息',
    fields: [
      { key: 'workCityDisplay', label: '工作城市' },
      { key: 'workAddress', label: '详细地址' },
    ],
  },
  {
    title: '职位内容',
    fields: [
      { key: 'accessibilityTags', label: '无障碍适配', type: 'tags' },
      { key: 'jobContent', label: '职位详情', span: 2 },
    ],
  },
];

const { Text } = Typography;

function getListErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
    if (error.status === 404) {
      return '加载失败';
    }

    return '加载失败';
  }

  return '加载失败';
}

function getReviewErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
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
}

function getLogErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
    return '日志加载失败';
  }

  return '日志加载失败';
}

function getWorkCityDisplay(detail: JobAuditDetail) {
  return [detail.workProvince, detail.workCity, detail.workDistrict]
    .filter((value) => value && value !== '-')
    .join(' / ') || '-';
}

function renderJobDetailValue(detail: JobAuditDetail, field: JobDetailField) {
  if (field.key === 'workCityDisplay') {
    return getWorkCityDisplay(detail);
  }

  const value = detail[field.key];

  if (field.key === 'auditStatus') {
    return <AdminStatusBadge {...jobAuditStatusMetaMap[detail.auditStatus]} />;
  }

  if (field.key === 'listingStatus') {
    return jobListingStatusLabelMap[detail.listingStatus];
  }

  if (field.type === 'optional' && !value) {
    return '无';
  }

  if (field.type === 'tags') {
    const tags = Array.isArray(value) ? value : [];

    return <ReviewDetailTags tags={tags} />;
  }

  if (field.key === 'jobContent') {
    return <ReviewDetailText preserveLineBreaks>{value ? String(value) : '-'}</ReviewDetailText>;
  }

  return renderReviewDetailEmpty(value);
}

function buildJobReviewDetailSections(detail: JobAuditDetail): ReviewDetailSection[] {
  return jobDetailSections.map((section) => ({
    title: section.title,
    fields: section.fields.map((field) => ({
      key: String(field.key),
      label: field.label,
      span: field.span === 2 ? 2 : 1,
      value: renderJobDetailValue(detail, field),
    })),
  }));
}

export function JobAuditPage() {
  const [modalApi, modalContextHolder] = Modal.useModal();
  const [rows, setRows] = useState<JobAuditRow[]>([]);
  const [tabCounts, setTabCounts] = useState<AdminTabCountMap<JobAuditTabKey>>({});
  const [draftKeyword, setDraftKeyword] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const [activeTabKey, setActiveTabKey] = useState<JobAuditTabKey>(JOB_AUDIT_DEFAULT_TAB);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [listReloadVersion, setListReloadVersion] = useState(0);
  const listRequestId = useRef(0);
  const [isLoading, setIsLoading] = useState(false);
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [detail, setDetail] = useState<JobAuditDetail | null>(null);
  const [selectedDetailJob, setSelectedDetailJob] = useState<JobAuditRow | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailErrorMessage, setDetailErrorMessage] = useState<string | null>(null);
  const [rejectingJob, setRejectingJob] = useState<JobAuditRow | null>(null);
  const [logDetail, setLogDetail] = useState<JobAuditLogDetail | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isLogLoading, setIsLogLoading] = useState(false);
  const [logErrorMessage, setLogErrorMessage] = useState<string | null>(null);
  const [selectedLogAuditTaskId, setSelectedLogAuditTaskId] = useState<string | null>(null);
  const [reviewingJobAuditTaskId, setReviewingJobAuditTaskId] = useState<string | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const visibleRows = rows.filter((row) => {
    const normalizedKeyword = submittedKeyword.trim().toLowerCase();

    if (!normalizedKeyword) {
      return true;
    }

    return [row.jobTitle, row.companyName].some((value) =>
      value.toLowerCase().includes(normalizedKeyword),
    );
  });

  const refreshRows = useCallback(async (
    showMessage = true,
    query: { tab?: JobAuditTabKey; page?: number; pageSize?: number } = {
      tab: activeTabKey,
      page,
      pageSize,
    },
  ) => {
    const requestId = ++listRequestId.current;
    setIsLoading(true);
    setListErrorMessage(null);

    try {
      const result = await jobAuditApi.list(query);
      if (requestId !== listRequestId.current) {
        return;
      }
      const tab = query.tab ?? JOB_AUDIT_DEFAULT_TAB;
      setRows(result.rows);
      setPage(result.pagination.page);
      setPageSize(result.pagination.pageSize);
      setTotal(result.pagination.total);
      setTabCounts((current) => ({ ...current, [tab]: result.pagination.total }));
    } catch (error) {
      if (requestId !== listRequestId.current) {
        return;
      }
      const errorMessage = getListErrorMessage(error);
      setRows([]);
      setListErrorMessage(errorMessage);
      if (showMessage) {
        messageApi.error(errorMessage);
      }
    } finally {
      if (requestId === listRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [activeTabKey, messageApi, page, pageSize]);

  const refreshAuditState = useCallback(
    async (showMessage = true) => {
      await refreshRows(showMessage);
    },
    [refreshRows],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshRows();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [listReloadVersion, refreshRows]);

  const handleTabChange = (key: string) => {
    setActiveTabKey(key as JobAuditTabKey);
    setPage(1);
    setRows([]);
    setTotal(0);
  };

  const handleSearch = () => {
    setSubmittedKeyword(draftKeyword);
    setPage(1);
    setRows([]);
    setTotal(0);
    setListReloadVersion((version) => version + 1);
  };

  const handleResetSearch = () => {
    setDraftKeyword('');
    setSubmittedKeyword('');
    setPage(1);
    setRows([]);
    setTotal(0);
    setListReloadVersion((version) => version + 1);
  };

  const handlePageChange = (nextPage: number, nextPageSize: number) => {
    setPage(nextPage);
    setPageSize(nextPageSize);
    setRows([]);
  };

  const returnToFirstPage = () => {
    setPage(1);
    setRows([]);
    setListReloadVersion((version) => version + 1);
  };

  const pagination = { page, pageSize, total };

  const openDetail = async (job: JobAuditRow) => {
    setIsDetailOpen(true);
    setSelectedDetailJob(job);
    setIsDetailLoading(true);
    setDetail(null);
    setDetailErrorMessage(null);

    try {
      const nextDetail = await jobAuditApi.detail(job.auditTaskId);
      setDetail(nextDetail);
    } catch (error) {
      setDetailErrorMessage(getListErrorMessage(error));
      messageApi.error(getListErrorMessage(error));
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openLogs = async (job: JobAuditRow) => {
    setSelectedLogAuditTaskId(job.auditTaskId);
    setIsLogOpen(true);
    setIsLogLoading(true);
    setLogErrorMessage(null);
    setLogDetail(null);

    try {
      const nextLogDetail = await jobAuditApi.logDetail(job.auditTaskId, { page: 1, pageSize: 10 });
      setLogDetail(nextLogDetail);
    } catch (error) {
      setLogErrorMessage(getLogErrorMessage(error));
      messageApi.error(getLogErrorMessage(error));
    } finally {
      setIsLogLoading(false);
    }
  };

  const changeLogPage = async (page: number, pageSize = 10) => {
    if (!selectedLogAuditTaskId) {
      return;
    }

    setIsLogLoading(true);
    setLogErrorMessage(null);

    try {
      const nextLogDetail = await jobAuditApi.logDetail(selectedLogAuditTaskId, { page, pageSize });
      setLogDetail(nextLogDetail);
    } catch (error) {
      setLogErrorMessage(getLogErrorMessage(error));
      messageApi.error(getLogErrorMessage(error));
    } finally {
      setIsLogLoading(false);
    }
  };

  const handleApprove = async (job: JobAuditRow) => {
    if (reviewingJobAuditTaskId) {
      return;
    }

    setReviewingJobAuditTaskId(job.auditTaskId);
    try {
      await jobAuditApi.approve(job.auditTaskId);
      messageApi.success(`${job.jobTitle} 已通过`);
      setIsDetailOpen(false);
      await refreshAuditState();
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void refreshAuditState(false);
    } finally {
      setReviewingJobAuditTaskId(null);
    }
  };

  const openApproveConfirm = (job: JobAuditRow) => {
    modalApi.confirm({
      title: '确认通过职位发布审核？',
      content: `通过后，职位「${job.jobTitle}」将进入后续发布流程。`,
      okText: '通过',
      cancelText: '取消',
      centered: true,
      okButtonProps: {
        loading: reviewingJobAuditTaskId === job.auditTaskId,
      },
      onOk: () => handleApprove(job),
    });
  };

  const handleReject = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        if (!rejectingJob) {
          return;
        }

        setReviewingJobAuditTaskId(rejectingJob.auditTaskId);
        try {
          await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason);
          messageApi.warning(`${rejectingJob.jobTitle} 已驳回`);
          setRejectingJob(null);
          setIsDetailOpen(false);
          rejectForm.resetFields();
          await refreshAuditState();
        } catch (error) {
          if (error instanceof JobAuditApiError) {
            messageApi.error(getReviewErrorMessage(error));
            void refreshAuditState(false);
          }
        } finally {
          setReviewingJobAuditTaskId(null);
        }
      })
      .catch(() => {
        // 表单校验失败由 AntD 展示字段错误；API 失败才进入上方提示和刷新逻辑。
      });
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <SearchCard>
        <Form.Item label="职位名称/企业">
          <Input
            allowClear
            className="admin-list-search"
            placeholder="输入职位名称或企业名称"
            value={draftKeyword}
            onChange={(event) => setDraftKeyword(event.target.value)}
            onPressEnter={handleSearch}
          />
        </Form.Item>
        <Space.Compact className="admin-filter-actions">
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleResetSearch}>
            重置
          </Button>
        </Space.Compact>
      </SearchCard>
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <AdminCountedTabs
            activeKey={activeTabKey}
            counts={tabCounts}
            items={jobAuditTabs}
            onChange={handleTabChange}
          />
        </div>
        <JobAuditTable
          rows={visibleRows}
          pagination={pagination}
          loading={isLoading}
          onPageChange={handlePageChange}
          onDetail={openDetail}
          onLog={openLogs}
          onApprove={openApproveConfirm}
          onReject={(auditTaskId) => {
            rejectForm.resetFields();
            setRejectingJob(rows.find((row) => row.auditTaskId === auditTaskId) ?? null);
          }}
          emptyText={
            listErrorMessage ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Space direction="vertical" size={8}>
                    <Text type="secondary">{listErrorMessage}</Text>
                    <Button onClick={() => void refreshRows()}>重新拉取</Button>
                  </Space>
                }
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  total > 0 ? (
                    <Space direction="vertical" size={8}>
                      <Text type="secondary">当前页暂无职位发布审核任务</Text>
                      <Button onClick={returnToFirstPage}>返回第一页</Button>
                    </Space>
                  ) : '暂无职位发布审核任务'
                }
              />
            )
          }
        />
      </Card>

      <Drawer
        title="职位审核详情"
        open={isDetailOpen}
        width={760}
        rootClassName="admin-job-detail-drawer"
        footer={
          detail ? (
            <AuditReviewFooter
              actions={[
                {
                  key: 'approve',
                  label: '通过',
                  type: 'primary',
                  disabled: Boolean(reviewingJobAuditTaskId) || !canApproveJob(detail.auditStatus),
                  loading: reviewingJobAuditTaskId === detail.auditTaskId,
                  onClick: () => openApproveConfirm(detail),
                },
                {
                  key: 'reject',
                  label: '驳回',
                  danger: true,
                  disabled: Boolean(reviewingJobAuditTaskId) || !canRejectJob(detail.auditStatus),
                  onClick: () => {
                    rejectForm.resetFields();
                    setRejectingJob(detail);
                  },
                },
              ]}
            />
          ) : null
        }
        onClose={() => setIsDetailOpen(false)}
      >
        {isDetailLoading ? (
          <div className="admin-drawer-loading">
            <Spin />
          </div>
        ) : detailErrorMessage ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Space direction="vertical" size={8}>
                <Text type="secondary">{detailErrorMessage}</Text>
                <Button onClick={() => selectedDetailJob ? void openDetail(selectedDetailJob) : setIsDetailOpen(false)}>
                  重新拉取
                </Button>
              </Space>
            }
          />
        ) : detail ? (
          <ReviewDetailSections sections={buildJobReviewDetailSections(detail)} cardSize="small" />
        ) : null}
      </Drawer>

      <Modal
        title="驳回职位发布审核"
        open={Boolean(rejectingJob)}
        okText="提交驳回"
        cancelText="取消"
        confirmLoading={rejectingJob ? reviewingJobAuditTaskId === rejectingJob.auditTaskId : false}
        onCancel={() => setRejectingJob(null)}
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

      <JobAuditLogDrawer
        detail={logDetail}
        errorMessage={logErrorMessage}
        loading={isLogLoading}
        open={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        onPageChange={changeLogPage}
      />
    </AdminPageShell>
  );
}
