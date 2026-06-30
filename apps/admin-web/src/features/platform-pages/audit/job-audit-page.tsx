'use client';

import { Alert, Button, Card, Drawer, Empty, Form, Input, Modal, Space, Spin, Tabs, Tag, Typography, message } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { JobAuditLogDrawer } from './job-audit-log-drawer';
import { JobAuditTable } from './job-audit-table';
import {
  JobAuditApiError,
  canApproveJob,
  canRejectJob,
  jobAuditApi,
  jobAuditStatusLabelMap,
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

const jobAuditTabs: Array<{ key: JobAuditTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
  { key: 'risk', label: '待人工复核' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
];

const jobDetailSections: JobDetailSection[] = [
  {
    title: '职位基础信息',
    fields: [
      { key: 'companyName', label: '企业名称' },
      { key: 'jobTitle', label: '职位名称' },
      { key: 'experienceRequirement', label: '经验要求' },
      { key: 'educationRequirement', label: '学历要求' },
      { key: 'salaryMin', label: '最低薪资' },
      { key: 'salaryMax', label: '最高薪资' },
      { key: 'headcount', label: '招聘人数' },
      { key: 'companyInfo', label: '企业资料' },
    ],
  },
  {
    title: '地址信息',
    fields: [
      { key: 'workCityDisplay', label: '工作城市' },
      { key: 'workAddress', label: '详细地址' },
      { key: 'latitude', label: '纬度' },
      { key: 'longitude', label: '经度' },
    ],
  },
  {
    title: '职位内容',
    fields: [
      { key: 'accessibilityTags', label: '无障碍适配', type: 'tags' },
      { key: 'jobTags', label: '岗位标签', type: 'tags' },
      { key: 'jobContent', label: '职位详情', span: 2 },
    ],
  },
  {
    title: '审核信息',
    fields: [
      { key: 'auditStatus', label: '审核状态' },
      { key: 'listingStatus', label: '上架状态' },
      { key: 'riskResult', label: '风控结果', span: 2 },
      { key: 'rejectReason', label: '驳回原因', span: 2, type: 'optional' },
    ],
  },
];

const { Text } = Typography;

function getListErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
    if (error.status === 404) {
      return '职位发布审核列表接口暂不可用，请等待 API 契约稳定后联调';
    }

    return `职位发布审核任务加载失败：${error.message}`;
  }

  return '职位发布审核任务加载失败，请稍后重试';
}

function getReviewErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
    if (error.status === 400) {
      return `审核提交失败：${error.message}`;
    }
    if (error.status === 404) {
      return '审核任务不存在或已被删除，请重新拉取列表';
    }
    if (error.status === 409) {
      return '当前审核任务状态已变化，请刷新列表后查看可用操作';
    }

    return error.message;
  }

  return '审核提交失败，请稍后重试';
}

function getLogErrorMessage(error: unknown) {
  if (error instanceof JobAuditApiError) {
    return `职位审核日志加载失败：${error.message}`;
  }

  return '职位审核日志加载失败，请稍后重试';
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
    return jobAuditStatusLabelMap[detail.auditStatus];
  }

  if (field.key === 'listingStatus') {
    return jobListingStatusLabelMap[detail.listingStatus];
  }

  if (field.type === 'optional' && !value) {
    return '无';
  }

  if (field.type === 'tags') {
    const tags = Array.isArray(value) ? value : [];

    if (tags.length === 0) {
      return '无';
    }

    return (
      <Space size={[6, 6]} wrap>
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Space>
    );
  }

  return value ? String(value) : '-';
}

export function JobAuditPage() {
  const [rows, setRows] = useState<JobAuditRow[]>([]);
  const [keyword, setKeyword] = useState('');
  const [activeTabKey, setActiveTabKey] = useState<JobAuditTabKey>('pending');
  const [isLoading, setIsLoading] = useState(false);
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [detail, setDetail] = useState<JobAuditDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailErrorMessage, setDetailErrorMessage] = useState<string | null>(null);
  const [rejectingJob, setRejectingJob] = useState<JobAuditRow | null>(null);
  const [logDetail, setLogDetail] = useState<JobAuditLogDetail | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isLogLoading, setIsLogLoading] = useState(false);
  const [logErrorMessage, setLogErrorMessage] = useState<string | null>(null);
  const [selectedLogAuditTaskId, setSelectedLogAuditTaskId] = useState<string | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const visibleRows = rows.filter((row) => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
      return true;
    }

    return [row.jobTitle, row.companyName].some((value) =>
      value.toLowerCase().includes(normalizedKeyword),
    );
  });

  const refreshRows = useCallback(async (showMessage = true, tab: JobAuditTabKey = activeTabKey) => {
    setIsLoading(true);
    setListErrorMessage(null);

    try {
      const nextRows = await jobAuditApi.list({ tab });
      setRows(nextRows);
    } catch (error) {
      const errorMessage = getListErrorMessage(error);
      setRows([]);
      setListErrorMessage(errorMessage);
      if (showMessage) {
        messageApi.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  }, [activeTabKey, messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshRows(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshRows]);

  const handleTabChange = (key: string) => {
    setActiveTabKey(key as JobAuditTabKey);
  };

  const openDetail = async (job: JobAuditRow) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    setDetail(null);
    setDetailErrorMessage(null);

    try {
      const nextDetail = await jobAuditApi.detail(job.auditTaskId);
      setDetail(nextDetail);
    } catch (error) {
      setDetailErrorMessage(getListErrorMessage(error));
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
    } finally {
      setIsLogLoading(false);
    }
  };

  const handleApprove = async (job: JobAuditRow) => {
    try {
      await jobAuditApi.approve(job.auditTaskId);
      messageApi.success(`${job.jobTitle} 已通过`);
      setIsDetailOpen(false);
      await refreshRows();
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      void refreshRows(false);
    }
  };

  const handleReject = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        if (!rejectingJob) {
          return;
        }

        await jobAuditApi.reject(rejectingJob.auditTaskId, values.reason);
        messageApi.warning(`${rejectingJob.jobTitle} 已驳回`);
        setRejectingJob(null);
        setIsDetailOpen(false);
        rejectForm.resetFields();
        await refreshRows();
      })
      .catch((error: unknown) => {
        if (error instanceof JobAuditApiError) {
          messageApi.error(getReviewErrorMessage(error));
          void refreshRows(false);
        }
        // 表单校验失败由 AntD 展示字段错误；API 失败才进入上方提示和刷新逻辑。
      });
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <Tabs
            activeKey={activeTabKey}
            items={jobAuditTabs.map((tab) => ({ key: tab.key, label: tab.label }))}
            onChange={handleTabChange}
          />
          <div className="admin-list-filter-row">
            <Input
              allowClear
              className="admin-list-search"
              placeholder="搜索职位名称、企业"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onPressEnter={() => void refreshRows()}
            />
            <Space.Compact>
              <Button type="primary" onClick={() => void refreshRows()}>
                查询
              </Button>
              <Button
                onClick={() => {
                  setKeyword('');
                  void refreshRows();
                }}
              >
                重置
              </Button>
            </Space.Compact>
          </div>
        </div>
        {listErrorMessage ? (
          <Alert
            showIcon
            type="warning"
            className="admin-list-alert"
            title="职位发布审核接口待联调"
            description={listErrorMessage}
            action={<Button onClick={() => void refreshRows()}>重新拉取</Button>}
          />
        ) : null}
        <JobAuditTable
          rows={visibleRows}
          loading={isLoading}
          onDetail={openDetail}
          onLog={openLogs}
          onApprove={handleApprove}
          onReject={(auditTaskId) => {
            rejectForm.resetFields();
            setRejectingJob(rows.find((row) => row.auditTaskId === auditTaskId) ?? null);
          }}
          emptyText={
            listErrorMessage ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="职位审核接口未返回可展示任务" />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无职位发布审核任务" />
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
            <Space className="admin-detail-footer">
              <Button
                type="primary"
                disabled={!canApproveJob(detail.auditStatus)}
                onClick={() => void handleApprove(detail)}
              >
                通过
              </Button>
              <Button
                danger
                disabled={!canRejectJob(detail.auditStatus)}
                onClick={() => {
                  rejectForm.resetFields();
                  setRejectingJob(detail);
                }}
              >
                驳回
              </Button>
            </Space>
          ) : null
        }
        onClose={() => setIsDetailOpen(false)}
      >
        {isDetailLoading ? (
          <div className="admin-drawer-loading">
            <Spin />
          </div>
        ) : detailErrorMessage ? (
          <Alert showIcon type="error" title="详情加载失败" description={detailErrorMessage} />
        ) : detail ? (
          <div className="admin-detail-sections">
            {jobDetailSections.map((section) => (
              <Card key={section.title} title={section.title} size="small">
                <div className="admin-detail-field-grid">
                  {section.fields.map((field) => (
                    <div
                      className={field.span === 2 ? 'admin-detail-field admin-detail-field-wide' : 'admin-detail-field'}
                      key={field.key}
                    >
                      <Text type="secondary" className="admin-detail-field-label">
                        {field.label}
                      </Text>
                      <div className="admin-detail-field-value">
                        {renderJobDetailValue(detail, field)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ) : null}
      </Drawer>

      <Modal
        title="驳回职位发布审核"
        open={Boolean(rejectingJob)}
        okText="提交驳回"
        cancelText="取消"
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
