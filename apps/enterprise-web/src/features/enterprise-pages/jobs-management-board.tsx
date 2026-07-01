'use client';

import {
  FileSearchOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Cascader,
  Checkbox,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tooltip,
  Typography,
  message,
} from 'antd';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { JOB_DESCRIPTION_MAX_LENGTH } from '@nuanyi/shared-kernel';

import {
  defaultRegisteredAddress,
  defaultRegisteredRegion,
  regionCascaderOptions,
} from './company/company-onboarding-constants';
import {
  createEnterpriseJobSessionContext,
  deleteEnterpriseJob,
  enterpriseJobDefaultSalaryMonths,
  enterpriseJobSalaryMaxValue,
  enterpriseJobSalaryMonthsOptions,
  getEnterpriseJob,
  listEnterpriseJobs,
  publishEnterpriseJob,
  saveEnterpriseJobDraft,
  submitEnterpriseJobForReview,
  unpublishEnterpriseJob,
  type EnterpriseJobAction,
  type EnterpriseJobAuditStatus,
  type EnterpriseJobListQuery,
  type EnterpriseJobRecord,
  type EnterpriseJobPublishStatus,
  type EnterpriseJobSalaryMode,
} from './jobs/job-management-adapter';
import { EnterpriseCountTabs } from './enterprise-count-tabs';
import { canManageEnterpriseJobs } from './jobs/job-management-auth';

const auditStatusMeta: Record<EnterpriseJobAuditStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: '#8c8c8c' },
  platform_pending: { label: '待审核', color: '#d48806' },
  approved: { label: '审核通过', color: '#389e0d' },
  rejected: { label: '审核驳回', color: '#cf1322' },
};

const publishStatusMeta: Record<EnterpriseJobPublishStatus, { label: string; color: string }> = {
  not_published: { label: '待上架', color: 'default' },
  published: { label: '已上架', color: 'success' },
  offline: { label: '已下架', color: 'default' },
};

const actionLabelMap: Record<EnterpriseJobAction, string> = {
  view: '查看',
  edit: '编辑',
  save_draft: '保存草稿',
  submit_for_review: '提审',
  publish: '上架',
  unpublish: '下架',
  delete: '删除',
};

const initialQuery: EnterpriseJobListQuery = {
  page: 1,
  pageSize: 10,
};

type JobEditorValues = Pick<
  EnterpriseJobRecord,
  | 'jobId'
  | 'title'
  | 'salaryMode'
  | 'salaryRange'
  | 'salaryMin'
  | 'salaryMax'
  | 'workAddress'
  | 'description'
  | 'experienceRequirement'
  | 'educationRequirement'
  | 'accessibilityTags'
> & {
  regionPath?: string[];
  salaryNegotiable?: boolean;
  salaryRange?: {
    min?: number;
    max?: number;
    months?: number;
  };
};
type JobPublishTabKey = 'all' | 'pending_or_offline' | 'published' | 'draft';
type JobQueryFormValues = Omit<EnterpriseJobListQuery, 'auditStatus' | 'publishStatus'> & {
  auditStatus?: EnterpriseJobAuditStatus | 'all';
  experienceRequirement?: string | 'all';
  educationRequirement?: string | 'all';
};

const publishTabLabels: Record<JobPublishTabKey, string> = {
  all: '全部',
  pending_or_offline: '待上架/已下架',
  published: '已上架',
  draft: '草稿',
};

const experienceRequirementOptions = [
  { label: '不限', value: '不限' },
  { label: '应届生', value: '应届生' },
  { label: '1年以内', value: '1年以内' },
  { label: '1-3年', value: '1-3年' },
  { label: '3-5年', value: '3-5年' },
  { label: '5-10年', value: '5-10年' },
  { label: '10年以上', value: '10年以上' },
];

const educationRequirementOptions = [
  { label: '不限', value: '不限' },
  { label: '初中及以下', value: '初中及以下' },
  { label: '高中/中专', value: '高中/中专' },
  { label: '大专', value: '大专' },
  { label: '本科', value: '本科' },
  { label: '硕士及以上', value: '硕士及以上' },
];

const accessibilityTagOptions = [
  { label: '可远程', value: '可远程' },
  { label: '无障碍办公', value: '无障碍办公' },
  { label: '接受听障', value: '接受听障' },
  { label: '弹性通勤', value: '弹性通勤' },
];

const jobTitleMaxLength = 14;
const jobDescriptionMaxLength = JOB_DESCRIPTION_MAX_LENGTH;
const jobAddressMaxLength = 30;
const salaryMaxValue = enterpriseJobSalaryMaxValue;

function getCityPickerValue(job: EnterpriseJobRecord | undefined): string[] | undefined {
  if (!job?.province || !job.city || !job.district) {
    return undefined;
  }

  return [job.province, job.city, job.district];
}

function toJobDraftInput(values: JobEditorValues, fallbackJobId: string | undefined) {
  const { regionPath, ...draftValues } = values;
  const [province, city, district] = regionPath ?? [];
  const salaryRange = values.salaryNegotiable
    ? undefined
    : typeof values.salaryRange?.min === 'number' && typeof values.salaryRange?.max === 'number'
    ? {
        min: values.salaryRange.min,
        max: values.salaryRange.max,
        months: values.salaryRange.months ?? enterpriseJobDefaultSalaryMonths,
      }
    : undefined;
  const salaryText = values.salaryNegotiable
    ? '面议'
    : salaryRange
    ? `${salaryRange.min} - ${salaryRange.max} 元/月`
    : undefined;
  const salaryMode: EnterpriseJobSalaryMode = values.salaryNegotiable ? 'negotiable' : 'range';

  return {
    ...draftValues,
    jobId: values.jobId ?? fallbackJobId,
    province,
    city,
    district,
    salaryMode,
    salaryRange,
    salaryMin: salaryRange?.min,
    salaryMax: salaryRange?.max,
    salaryText,
  };
}

function JobEditorSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <Space className="enterprise-job-editor-section" direction="vertical" size={12}>
      <div className="enterprise-job-editor-section-header">
        <span className="enterprise-job-editor-section-accent" aria-hidden="true" />
        <Typography.Text strong className="enterprise-job-editor-section-title">
          {title}
        </Typography.Text>
      </div>
      <div className="enterprise-job-editor-section-body">
        {children}
      </div>
    </Space>
  );
}

function normalizeJobQuery(query: JobQueryFormValues): EnterpriseJobListQuery {
  const nextQuery: EnterpriseJobListQuery = {
    page: query.page ?? initialQuery.page,
    pageSize: query.pageSize ?? initialQuery.pageSize,
  };

  if (query.keyword?.trim()) {
    nextQuery.keyword = query.keyword.trim();
  }
  if (query.auditStatus && query.auditStatus !== 'all') {
    nextQuery.auditStatus = query.auditStatus;
  }

  return nextQuery;
}

function matchesPublishTab(job: EnterpriseJobRecord, tab: JobPublishTabKey): boolean {
  // 当前 Tab 是 mock 页面验收口径；真实 API 分页/统计需改为服务端查询。
  if (tab === 'all') {
    return true;
  }
  if (tab === 'draft') {
    return job.auditStatus === 'draft';
  }
  if (tab === 'published') {
    return job.publishStatus === 'published';
  }

  return (
    (job.publishStatus === 'not_published' || job.publishStatus === 'offline')
    && job.auditStatus !== 'draft'
  );
}

function getPublishTabCount(jobs: EnterpriseJobRecord[], tab: JobPublishTabKey): number {
  return jobs.filter((job) => matchesPublishTab(job, tab)).length;
}

function matchesSubmittedFilters(job: EnterpriseJobRecord, filters: JobQueryFormValues): boolean {
  if (
    filters.experienceRequirement
    && filters.experienceRequirement !== 'all'
    && job.experienceRequirement !== filters.experienceRequirement
  ) {
    return false;
  }
  if (
    filters.educationRequirement
    && filters.educationRequirement !== 'all'
    && job.educationRequirement !== filters.educationRequirement
  ) {
    return false;
  }

  return true;
}

function compareUpdatedAtDesc(left: EnterpriseJobRecord, right: EnterpriseJobRecord): number {
  return right.updatedAt.localeCompare(left.updatedAt);
}

function sortJobsByActiveTab(jobs: EnterpriseJobRecord[], tab: JobPublishTabKey): EnterpriseJobRecord[] {
  if (tab !== 'pending_or_offline') {
    return [...jobs].sort(compareUpdatedAtDesc);
  }

  // 待上架/已下架合并展示时，先按最新上架状态分组，再按更新时间倒序。
  return [...jobs].sort((left, right) => {
    const leftRank = left.publishStatus === 'not_published' ? 0 : 1;
    const rightRank = right.publishStatus === 'not_published' ? 0 : 1;
    return leftRank === rightRank ? compareUpdatedAtDesc(left, right) : leftRank - rightRank;
  });
}

function JobAuditStatusText({ status }: { status: EnterpriseJobAuditStatus }) {
  const meta = auditStatusMeta[status];

  return (
    <Space size={8}>
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: meta.color,
          display: 'inline-block',
        }}
      />
      <Typography.Text>{meta.label}</Typography.Text>
    </Space>
  );
}

function formatJobRegion(job: EnterpriseJobRecord): string {
  const region = [job.province, job.city, job.district].filter(Boolean).join(' / ');
  return region || job.city || '待填写';
}

function formatRichTextPreview(value: string | undefined): string {
  return value?.trim() || '暂无';
}

function formatSalaryRange(job: EnterpriseJobRecord): string {
  if (job.salaryMode === 'negotiable' || job.salaryNegotiable) {
    return '面议';
  }
  if (job.salaryMin !== undefined && job.salaryMax !== undefined) {
    return `${job.salaryMin} - ${job.salaryMax} 元/月`;
  }

  return job.salaryText || '待填写';
}

function canRunJobAction(job: EnterpriseJobRecord, action: EnterpriseJobAction): boolean {
  return job.availableActions.includes(action);
}

function getDisabledActionTip(job: EnterpriseJobRecord, action: EnterpriseJobAction): string | undefined {
  if (action === 'edit' && job.publishStatus === 'published') {
    return '需要先下架，才可编辑';
  }
  if (action === 'submit_for_review' && !canRunJobAction(job, action)) {
    return '仅草稿或审核驳回职位可提审';
  }
  if (action === 'publish' && !canRunJobAction(job, action)) {
    return '仅审核通过且待上架/已下架职位可上架';
  }
  if (action === 'unpublish' && !canRunJobAction(job, action)) {
    return '仅已上架职位可下架';
  }
  if (action === 'delete' && !canRunJobAction(job, action)) {
    return '待审核或已上架职位不可删除';
  }

  return undefined;
}

export function JobsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<JobQueryFormValues>();
  const [editorForm] = Form.useForm<JobEditorValues>();
  const salaryNegotiable = Form.useWatch('salaryNegotiable', editorForm);
  const sessionContext = useMemo(() => createEnterpriseJobSessionContext(session), [session]);
  const [jobs, setJobs] = useState<EnterpriseJobRecord[]>([]);
  const [apiReady, setApiReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<EnterpriseJobRecord>();
  const [detailJob, setDetailJob] = useState<EnterpriseJobRecord>();
  const [saving, setSaving] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activePublishTab, setActivePublishTab] = useState<JobPublishTabKey>('all');
  const [submittedFilters, setSubmittedFilters] = useState<JobQueryFormValues>(initialQuery);
  const canManageJobs = canManageEnterpriseJobs(session);

  const filteredJobs = useMemo(
    () => sortJobsByActiveTab(
      jobs
        .filter((job) => matchesPublishTab(job, activePublishTab))
        .filter((job) => matchesSubmittedFilters(job, submittedFilters)),
      activePublishTab,
    ),
    [activePublishTab, jobs, submittedFilters],
  );

  const publishTabItems = useMemo(
    () => (Object.keys(publishTabLabels) as JobPublishTabKey[]).map((key) => ({
      key,
      label: publishTabLabels[key],
      count: getPublishTabCount(
        jobs.filter((job) => matchesSubmittedFilters(job, submittedFilters)),
        key,
      ),
    })),
    [jobs, submittedFilters],
  );

  async function loadJobs(query: JobQueryFormValues = initialQuery) {
    setSubmittedFilters(query);
    setLoading(true);
    setHasLoadError(false);
    try {
      const result = await listEnterpriseJobs(normalizeJobQuery(query), sessionContext);
      setJobs(result.items);
      setApiReady(result.apiReady);
    } catch {
      setJobs([]);
      setApiReady(false);
      setHasLoadError(true);
      messageApi.error({ key: 'jobs-load-error', content: '加载失败' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listEnterpriseJobs(initialQuery, sessionContext)
      .then((result) => {
        if (ignore) {
          return;
        }
        setJobs(result.items);
        setApiReady(result.apiReady);
        setHasLoadError(false);
      })
      .catch(() => {
        if (ignore) {
          return;
        }
        setJobs([]);
        setApiReady(false);
        setHasLoadError(true);
        messageApi.error({ key: 'jobs-load-error', content: '加载失败' });
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [messageApi, sessionContext]);

  useEffect(() => {
    if (salaryNegotiable) {
      editorForm.setFieldsValue({
        salaryRange: undefined,
        salaryMin: undefined,
        salaryMax: undefined,
      });
      editorForm.setFields([
        { name: ['salaryRange', 'min'], errors: [] },
        { name: ['salaryRange', 'max'], errors: [] },
        { name: ['salaryRange', 'months'], errors: [] },
        { name: 'salaryMin', errors: [] },
        { name: 'salaryMax', errors: [] },
      ]);
    }
  }, [editorForm, salaryNegotiable]);

  function openCreateDrawer() {
    // 前端入口以前端 session 企业认证态兜底；最终权限仍以后端 session/API 校验为准。
    if (!canManageJobs) {
      messageApi.warning('请先完成企业认证');
      return;
    }

    setEditingJob(undefined);
    editorForm.resetFields();
    editorForm.setFieldsValue({
      jobId: undefined,
      regionPath: [...defaultRegisteredRegion],
      workAddress: defaultRegisteredAddress,
      accessibilityTags: ['无障碍办公'],
      salaryNegotiable: false,
      salaryRange: { months: enterpriseJobDefaultSalaryMonths },
    });
    setEditorOpen(true);
  }

  function openEditDrawer(job: EnterpriseJobRecord) {
    setEditingJob(job);
    editorForm.setFieldsValue({
      jobId: job.jobId,
      title: job.title,
      regionPath: getCityPickerValue(job),
      salaryMode: job.salaryMode,
      salaryRange: job.salaryRange ?? (
        typeof job.salaryMin === 'number' && typeof job.salaryMax === 'number'
          ? { min: job.salaryMin, max: job.salaryMax, months: enterpriseJobDefaultSalaryMonths }
          : { months: enterpriseJobDefaultSalaryMonths }
      ),
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryNegotiable: job.salaryNegotiable,
      workAddress: job.workAddress,
      description: job.description,
      experienceRequirement: job.experienceRequirement,
      educationRequirement: job.educationRequirement,
      accessibilityTags: job.accessibilityTags,
    });
    setEditorOpen(true);
  }

  async function openDetailDrawer(job: EnterpriseJobRecord) {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      setDetailJob(await getEnterpriseJob(job.jobId, sessionContext));
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '职位详情暂不可用');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSaveDraft() {
    try {
      if (!canManageJobs) {
        messageApi.warning('请先完成企业认证');
        return;
      }

      const values = await editorForm.validateFields();
      setSaving(true);
      await saveEnterpriseJobDraft(toJobDraftInput(values, editingJob?.jobId), sessionContext);
      setEditorOpen(false);
      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success('草稿已保存');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitReviewFromEditor() {
    try {
      if (!canManageJobs) {
        messageApi.warning('请先完成企业认证');
        return;
      }

      const values = await editorForm.validateFields();
      setSaving(true);
      const savedJob = await saveEnterpriseJobDraft(toJobDraftInput(values, editingJob?.jobId), sessionContext);
      // mock 页面也按真实流程处理：提交审核后重新拉列表，避免停留在旧状态。
      await submitEnterpriseJobForReview(savedJob.jobId, sessionContext);
      setEditorOpen(false);
      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success('已提交平台审核');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  function insertDescriptionTemplate(template: string) {
    const currentValue = editorForm.getFieldValue('description')?.trim();
    editorForm.setFieldValue('description', currentValue ? `${currentValue}\n${template}` : template);
  }

  function validateSalaryValue(label: string, value: number | undefined): Promise<void> {
    if (editorForm.getFieldValue('salaryNegotiable') === true) {
      return Promise.resolve();
    }
    if (value === undefined || value === null) {
      return Promise.reject(new Error(`请输入${label}`));
    }
    if (value < 0 || value > salaryMaxValue) {
      return Promise.reject(new Error(`${label}需在 0 到 999999 元之间`));
    }

    return Promise.resolve();
  }

  function validateSalaryRangeMax(value: number | undefined): Promise<void> {
    const salaryMin = editorForm.getFieldValue(['salaryRange', 'min']) as number | undefined;
    return validateSalaryValue('最高薪资', value)
      .then(() => {
        if (salaryNegotiable || salaryMin === undefined || salaryMin === null || value === undefined || value === null || value >= salaryMin) {
          return Promise.resolve();
        }

        return Promise.reject(new Error('最高薪资不能低于最低薪资'));
      });
  }

  async function handleAction(action: EnterpriseJobAction, job?: EnterpriseJobRecord) {
    try {
      if (action === 'view' && job) {
        await openDetailDrawer(job);
        return;
      } else if (action === 'edit' && job) {
        openEditDrawer(job);
        return;
      } else if (action === 'save_draft') {
        openCreateDrawer();
        return;
      } else if (action === 'submit_for_review' && job) {
        if (!canManageJobs) {
          messageApi.warning('请先完成企业认证');
          return;
        }

        await submitEnterpriseJobForReview(job.jobId, sessionContext);
      } else if (action === 'publish' && job) {
        await publishEnterpriseJob(job.jobId, sessionContext);
      } else if (action === 'unpublish' && job) {
        await unpublishEnterpriseJob(job.jobId, sessionContext);
      } else if (action === 'delete' && job) {
        await deleteEnterpriseJob(job.jobId, sessionContext);
      }

      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success(action === 'delete' ? '职位已删除' : `${actionLabelMap[action]}成功`);
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '职位操作暂不可用');
    }
  }

  const jobColumns = [
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      width: 220,
      render: (title: string) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{title}</Typography.Text>
        </Space>
      ),
    },
    {
      title: '经验要求',
      dataIndex: 'experienceRequirement',
      key: 'experienceRequirement',
      width: 112,
      render: (value: string | undefined) => value || '不限',
    },
    {
      title: '学历要求',
      dataIndex: 'educationRequirement',
      key: 'educationRequirement',
      width: 112,
      render: (value: string | undefined) => value || '不限',
    },
    {
      title: '工作城市',
      dataIndex: 'city',
      key: 'city',
      width: 96,
    },
    {
      title: '薪资',
      dataIndex: 'salaryText',
      key: 'salaryText',
      width: 96,
      render: (_: string, row: EnterpriseJobRecord) => (
        <Typography.Text>{formatSalaryRange(row)}</Typography.Text>
      ),
    },
    {
      title: '投递数',
      dataIndex: 'applications',
      key: 'applications',
      width: 96,
      sorter: (a: EnterpriseJobRecord, b: EnterpriseJobRecord) => a.applications - b.applications,
    },
    {
      title: '审核状态',
      dataIndex: 'auditStatus',
      key: 'auditStatus',
      width: 128,
      render: (status: EnterpriseJobAuditStatus) => <JobAuditStatusText status={status} />,
    },
    {
      title: '上架状态',
      dataIndex: 'publishStatus',
      key: 'publishStatus',
      width: 112,
      render: (status: EnterpriseJobPublishStatus) => (
        <Typography.Text>{publishStatusMeta[status].label}</Typography.Text>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 156,
    },
    {
      title: '操作',
      key: 'actions',
      width: 148,
      render: (_: unknown, row: EnterpriseJobRecord) => (
        <Space direction="vertical" size={2} className="enterprise-job-actions">
          <Space size={8} wrap={false} className="enterprise-job-action-row">
            <Button type="link" onClick={() => void handleAction('view', row)}>
              查看
            </Button>
            <Tooltip title={getDisabledActionTip(row, 'edit')}>
              <span>
                <Button
                  type="link"
                  disabled={!canRunJobAction(row, 'edit') || row.publishStatus === 'published'}
                  onClick={() => void handleAction('edit', row)}
                >
                  编辑
                </Button>
              </span>
            </Tooltip>
          </Space>
          <Space size={8} wrap={false} className="enterprise-job-action-row">
            <Tooltip title={getDisabledActionTip(row, 'submit_for_review')}>
              <span>
                <Button
                  type="link"
                  disabled={!canRunJobAction(row, 'submit_for_review')}
                  onClick={() => void handleAction('submit_for_review', row)}
                >
                  提审
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={getDisabledActionTip(row, 'publish')}>
              <span>
                <Button
                  type="link"
                  disabled={!canRunJobAction(row, 'publish')}
                  onClick={() => void handleAction('publish', row)}
                >
                  上架
                </Button>
              </span>
            </Tooltip>
          </Space>
          <Space size={8} wrap={false} className="enterprise-job-action-row">
            <Tooltip title={getDisabledActionTip(row, 'unpublish')}>
              <span>
                <Popconfirm
                  title="确认下架该职位？"
                  description="下架后小程序端将不再展示该职位。"
                  okText="确认下架"
                  cancelText="取消"
                  disabled={!canRunJobAction(row, 'unpublish')}
                  onConfirm={() => void handleAction('unpublish', row)}
                >
                  <Button type="link" disabled={!canRunJobAction(row, 'unpublish')}>下架</Button>
                </Popconfirm>
              </span>
            </Tooltip>
            <Tooltip title={getDisabledActionTip(row, 'delete')}>
              <span>
                <Popconfirm
                  title="确认删除该职位？"
                  description="删除后将从职位列表移除，待审核或已上架职位不可删除。"
                  okText="确认删除"
                  cancelText="取消"
                  disabled={!canRunJobAction(row, 'delete')}
                  onConfirm={() => void handleAction('delete', row)}
                >
                  <Button type="link" danger disabled={!canRunJobAction(row, 'delete')}>删除</Button>
                </Popconfirm>
              </span>
            </Tooltip>
          </Space>
        </Space>
      ),
    },
  ];

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <Row gutter={[16, 16]} align="stretch">
        <Col span={24}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card>
              <Form
                form={queryForm}
                layout="vertical"
                initialValues={initialQuery}
                onFinish={(values) => void loadJobs({ ...initialQuery, ...values })}
              >
                <Row gutter={[16, 0]}>
                  <Col xs={24} md={12} xl={6}>
                    <Form.Item label="职位关键词" name="keyword">
                      <Input placeholder="搜索职位名称、城市或负责人" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={8} xl={5}>
                    <Form.Item label="审核状态" name="auditStatus">
                      <Select
                        placeholder="全部审核状态"
                        options={[
                          { value: 'all', label: '全部' },
                          { value: 'draft', label: '草稿' },
                          { value: 'platform_pending', label: '待平台审核' },
                          { value: 'approved', label: '审核通过' },
                          { value: 'rejected', label: '审核驳回' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={8} xl={5}>
                    <Form.Item label="经验要求" name="experienceRequirement">
                      <Select
                        placeholder="全部经验要求"
                        options={[
                          { value: 'all', label: '全部' },
                          ...experienceRequirementOptions,
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={8} xl={5}>
                    <Form.Item label="学历要求" name="educationRequirement">
                      <Select
                        placeholder="全部学历要求"
                        options={[
                          { value: 'all', label: '全部' },
                          ...educationRequirementOptions,
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} md={8} xl={3}>
                    <Form.Item label=" ">
                      <Space wrap>
                        <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>
                          查询
                        </Button>
                        <Button
                          icon={<ReloadOutlined />}
                          onClick={() => {
                            queryForm.resetFields();
                            setActivePublishTab('all');
                            setSubmittedFilters(initialQuery);
                            void loadJobs(initialQuery);
                          }}
                        >
                          重置
                        </Button>
                      </Space>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card
              title="职位列表"
              extra={(
                <Button type="primary" icon={<PlusOutlined />} disabled={!apiReady} onClick={openCreateDrawer}>
                  发布职位
                </Button>
              )}
            >
              <EnterpriseCountTabs
                activeKey={activePublishTab}
                items={publishTabItems}
                onChange={(key) => {
                  setActivePublishTab(key as JobPublishTabKey);
                  void loadJobs({ ...initialQuery, ...queryForm.getFieldsValue(true) });
                }}
              />
              <Table
                rowKey="jobId"
                columns={jobColumns}
                dataSource={filteredJobs}
                loading={loading}
                locale={{
                  emptyText: (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={hasLoadError ? '请稍后重试' : '暂无职位数据'}
                    />
                  ),
                }}
                pagination={{ pageSize: initialQuery.pageSize, total: filteredJobs.length, showSizeChanger: false }}
                scroll={{ x: 1336 }}
              />
            </Card>
          </Space>
        </Col>
      </Row>

      <Drawer
        title={editingJob ? '编辑职位' : '发布职位'}
        width={560}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        footer={(
          <Space style={{ display: 'flex', justifyContent: 'center' }}>
            <Button onClick={handleSaveDraft} loading={saving}>保存草稿</Button>
            <Button type="primary" onClick={handleSubmitReviewFromEditor} loading={saving}>
              提审
            </Button>
          </Space>
        )}
      >
        <Form form={editorForm} layout="vertical" requiredMark={false}>
          <Form.Item name="jobId" hidden>
            <Input />
          </Form.Item>
          <JobEditorSection title="职位基础信息">
            <Form.Item
              label="职位标题"
              name="title"
              rules={[
                { required: true, message: '请输入职位标题' },
                { max: jobTitleMaxLength, message: '职位标题需在 14 个字以内' },
              ]}
            >
              <Input maxLength={jobTitleMaxLength} showCount placeholder="例如：客服专员" />
            </Form.Item>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="经验要求"
                  name="experienceRequirement"
                  rules={[{ required: true, message: '请选择经验要求' }]}
                >
                  <Select placeholder="请选择经验要求" options={experienceRequirementOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="学历要求"
                  name="educationRequirement"
                  rules={[{ required: true, message: '请选择学历要求' }]}
                >
                  <Select placeholder="请选择学历要求" options={educationRequirementOptions} />
                </Form.Item>
              </Col>
            </Row>
          </JobEditorSection>

          <JobEditorSection title="薪资信息">
            <Form.Item name="salaryNegotiable" valuePropName="checked" style={{ marginBottom: 4 }}>
              <Checkbox>薪资面议</Checkbox>
            </Form.Item>
            <Row gutter={16} align="top">
              <Col xs={24} md={8}>
                <Form.Item
                  label="薪资范围"
                  name={['salaryRange', 'min']}
                  rules={[
                    {
                      validator: (_, value: number | undefined) => validateSalaryValue('最低薪资', value),
                    },
                  ]}
                >
                  <InputNumber
                    disabled={salaryNegotiable}
                    step={1000}
                    addonAfter="最低"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  label=" "
                  name={['salaryRange', 'max']}
                  dependencies={[['salaryRange', 'min'], 'salaryNegotiable']}
                  rules={[
                    {
                      validator: (_, value: number | undefined) => validateSalaryRangeMax(value),
                    },
                  ]}
                >
                  <InputNumber
                    disabled={salaryNegotiable}
                    step={1000}
                    addonAfter="最高"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item
                  label="薪水月数"
                  name={['salaryRange', 'months']}
                  rules={[
                    {
                      validator: (_, value: number | undefined) => {
                        if (salaryNegotiable) {
                          return Promise.resolve();
                        }
                        return value ? Promise.resolve() : Promise.reject(new Error('请选择薪水月数'));
                      },
                    },
                  ]}
                >
                  <Select
                    disabled={salaryNegotiable}
                    options={enterpriseJobSalaryMonthsOptions.map((value) => ({
                      label: `${value} 个月`,
                      value,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>
          </JobEditorSection>

          <JobEditorSection title="地点信息">
            <Form.Item
              label="工作城市"
              name="regionPath"
              rules={[{ required: true, message: '请选择工作城市' }]}
            >
              <Cascader options={[...regionCascaderOptions]} placeholder="请选择省 / 市 / 区" />
            </Form.Item>
            <Form.Item
              label="详细地址"
              name="workAddress"
              rules={[
                { required: true, message: '请输入详细地址' },
                { max: jobAddressMaxLength, message: '详细地址需在 30 个字以内' },
              ]}
            >
              <Input maxLength={jobAddressMaxLength} showCount placeholder="请输入详细地址；真实地图选点等待 API/地图能力接入" />
            </Form.Item>
          </JobEditorSection>

          <JobEditorSection title="详情信息">
            <Form.Item
              label="无障碍适配"
              name="accessibilityTags"
              rules={[
                {
                  validator(_, value: string[] | undefined) {
                    if ((value?.length ?? 0) > 3) {
                      return Promise.reject(new Error('无障碍适配最多选择 3 个标签'));
                    }
                    if (value?.some((item) => item.length > 6)) {
                      return Promise.reject(new Error('无障碍适配单个标签需在 6 个字以内'));
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Select
                mode="multiple"
                maxCount={3}
                placeholder="请选择无障碍适配"
                options={accessibilityTagOptions}
              />
            </Form.Item>
            <Form.Item
              label="职位详情"
              name="description"
              rules={[
                { required: true, message: '请输入职位详情' },
                { max: jobDescriptionMaxLength, message: '职位详情需在 5000 字以内' },
              ]}
            >
              <RichTextDescriptionInput onInsertTemplate={insertDescriptionTemplate} />
            </Form.Item>
          </JobEditorSection>
        </Form>
      </Drawer>

      <Drawer
        title="职位详情"
        width={560}
        open={detailOpen}
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
        extra={detailJob ? (
          <Space size={16} wrap>
            <JobAuditStatusText status={detailJob.auditStatus} />
            <Typography.Text type="secondary">
              上下架：{publishStatusMeta[detailJob.publishStatus].label}
            </Typography.Text>
          </Space>
        ) : null}
      >
        {detailJob ? (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <JobEditorSection title="职位基础信息">
              <div className="enterprise-job-detail-grid">
                <JobDetailField label="职位名称" value={detailJob.title} wide />
                <JobDetailField label="经验要求" value={detailJob.experienceRequirement ?? '不限'} />
                <JobDetailField label="学历要求" value={detailJob.educationRequirement ?? '不限'} />
              </div>
            </JobEditorSection>
            <JobEditorSection title="薪资信息">
              <div className="enterprise-job-detail-grid">
                <JobDetailField
                  label="是否薪资面议"
                  value={detailJob.salaryMode === 'negotiable' || detailJob.salaryNegotiable ? '是' : '否'}
                />
                <JobDetailField label="薪资范围" value={formatSalaryRange(detailJob)} />
              </div>
            </JobEditorSection>
            <JobEditorSection title="地点信息">
              <div className="enterprise-job-detail-grid">
                <JobDetailField label="工作城市" value={formatJobRegion(detailJob)} wide />
                <JobDetailField label="详细地址" value={detailJob.workAddress} wide />
              </div>
            </JobEditorSection>
            <JobEditorSection title="详情信息">
              <div className="enterprise-job-detail-grid">
                <JobDetailField
                  label="无障碍适配"
                  value={detailJob.accessibilityTags?.length ? detailJob.accessibilityTags.join('、') : '暂无'}
                  wide
                />
                <JobDetailField
                  label="职位详情"
                  value={formatRichTextPreview(detailJob.description)}
                  wide
                  multiline
                />
              </div>
            </JobEditorSection>
          </Space>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无职位详情" />
        )}
      </Drawer>
    </Space>
  );
}

function RichTextDescriptionInput({
  value,
  onChange,
  onInsertTemplate,
}: {
  value?: string;
  onChange?: (value: string) => void;
  onInsertTemplate: (template: string) => void;
}) {
  return (
    <Space direction="vertical" size={8} style={{ width: '100%' }}>
      <Space size={8} wrap>
        <Button size="small" onClick={() => onInsertTemplate('【岗位职责】')}>
          岗位职责
        </Button>
        <Button size="small" onClick={() => onInsertTemplate('【任职要求】')}>
          任职要求
        </Button>
        <Button size="small" onClick={() => onInsertTemplate('【无障碍支持】')}>
          无障碍支持
        </Button>
      </Space>
      <Input.TextArea
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        rows={7}
        maxLength={jobDescriptionMaxLength}
        showCount
        placeholder="可按岗位职责、任职要求、无障碍支持分段填写"
      />
    </Space>
  );
}

function JobDetailField({
  label,
  value,
  wide,
  multiline,
}: {
  label: string;
  value: string;
  wide?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className={wide ? 'enterprise-job-detail-field enterprise-job-detail-field-wide' : 'enterprise-job-detail-field'}>
      <Typography.Text type="secondary" className="enterprise-job-detail-label">
        {label}
      </Typography.Text>
      <Typography.Text className="enterprise-job-detail-value" style={{ whiteSpace: multiline ? 'pre-wrap' : undefined }}>
        {value}
      </Typography.Text>
    </div>
  );
}
