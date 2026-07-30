import {
  Button,
  Empty,
  Form,
  Input,
  Popconfirm,
  Space,
  Tooltip,
  Typography,
  type FormInstance,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  JOB_DESCRIPTION_MAX_LENGTH,
  EnterprisePermissionCode,
  type EnterpriseJobBatchPublishResponseDto,
  enterpriseJobPostingStatusGroupStatuses,
  type EnterpriseJobPostingStatusGroup,
  type EnterpriseJobPostingStatusCountsDto,
} from '@nuanyi/shared-kernel';

import {
  enterpriseJobDefaultSalaryMonths,
  enterpriseJobSalaryMaxValue,
  formatEnterpriseJobSalaryText,
  type EnterpriseJobAction,
  type EnterpriseJobAuditStatus,
  type EnterpriseJobPublishStatus,
  type EnterpriseJobRecord,
  type EnterpriseJobSalaryMode,
} from './jobs/job-management-adapter';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import {
  buildEnterpriseActionStateKey,
  isEnterpriseActionStateRunning,
} from './action-state-key';
import {
  type EnterpriseActionPermissionDecision,
  resolveEnterpriseJobActionPermission,
} from './enterprise-action-permission-facade';

export const auditStatusMeta: Record<EnterpriseJobAuditStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: '#8c8c8c' },
  platform_pending: { label: '待审核', color: '#d48806' },
  approved: { label: '审核通过', color: '#389e0d' },
  rejected: { label: '审核驳回', color: '#cf1322' },
};

export const publishStatusMeta: Record<EnterpriseJobPublishStatus, { label: string; color: string }> = {
  not_published: { label: '待上架', color: 'default' },
  published: { label: '已上架', color: 'success' },
  offline: { label: '已下架', color: 'default' },
};

export const actionLabelMap: Record<EnterpriseJobAction, string> = {
  view: '查看',
  edit: '编辑',
  save_draft: '保存草稿',
  submit_for_review: '提审',
  publish: '上架',
  unpublish: '下架',
  delete: '删除',
};

export function canCreateEnterpriseJob(permissions: readonly EnterprisePermissionCode[]): boolean {
  return permissions.includes(EnterprisePermissionCode.JobCreate);
}

export function buildJobActionKey(jobId: string, action: EnterpriseJobAction) {
  return buildEnterpriseActionStateKey(jobId, action);
}

export function canSelectEnterpriseJobForBatchPublish(
  job: Pick<EnterpriseJobRecord, 'auditStatus' | 'availableActions' | 'publishStatus'>,
  permissions: readonly EnterprisePermissionCode[],
): boolean {
  return resolveEnterpriseJobActionPermission({ job, action: 'publish', permissions }).enabled;
}

export function getEnterpriseJobBatchPublishJobIds(
  jobs: readonly Pick<EnterpriseJobRecord, 'jobId'>[],
): string[] {
  return jobs.map((job) => job.jobId);
}

export function getEnterpriseJobBatchPublishResultMessage(
  items: EnterpriseJobBatchPublishResponseDto['items'],
): { content: string; type: 'success' | 'warning' } {
  const succeeded = items.filter((item) => item.success);
  const failed = items.filter((item) => !item.success);

  if (failed.length === 0) {
    return { type: 'success', content: `已批量上架 ${succeeded.length} 个职位。` };
  }

  return {
    type: 'warning',
    content: `批量上架完成：成功 ${succeeded.length} 个，失败 ${failed.length} 个（${failed.map((item) => item.jobId).join('、')}）。`,
  };
}

export function isJobActionBusy(
  runningActionKey: string | undefined,
  jobId: string,
  action?: EnterpriseJobAction,
) {
  if (!runningActionKey) {
    return false;
  }

  return isEnterpriseActionStateRunning(runningActionKey, jobId, action);
}

export const initialQuery = {
  page: 1,
  pageSize: 10,
};

export type JobEditorValues = Pick<
  EnterpriseJobRecord,
  | 'jobId'
  | 'title'
  | 'jobCatalogLeafId'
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

export type JobQueryFormValues = {
  keyword?: string;
};

export type EnterpriseJobStatusTabKey = 'all' | EnterpriseJobPostingStatusGroup;

const enterpriseJobStatusTabs: Array<{ key: EnterpriseJobPostingStatusGroup; label: string }> = [
  { key: 'pending_submission', label: '待提交审核' },
  { key: 'pending_review', label: '待审核' },
  { key: 'pending_publish', label: '待上架' },
  { key: 'published', label: '已上架' },
];

export const experienceRequirementOptions = [
  { label: '不限', value: '不限' },
  { label: '应届生', value: '应届生' },
  { label: '1年以内', value: '1年以内' },
  { label: '1-3年', value: '1-3年' },
  { label: '3-5年', value: '3-5年' },
  { label: '5-10年', value: '5-10年' },
  { label: '10年以上', value: '10年以上' },
];

export const educationRequirementOptions = [
  { label: '不限', value: '不限' },
  { label: '初中及以下', value: '初中及以下' },
  { label: '高中/中专', value: '高中/中专' },
  { label: '大专', value: '大专' },
  { label: '本科', value: '本科' },
  { label: '硕士及以上', value: '硕士及以上' },
];

export const accessibilityTagOptions = [
  { label: '可远程', value: '可远程' },
  { label: '无障碍办公', value: '无障碍办公' },
  { label: '接受听障', value: '接受听障' },
  { label: '弹性通勤', value: '弹性通勤' },
];

export const jobTitleMaxLength = 14;
export const jobDescriptionMaxLength = JOB_DESCRIPTION_MAX_LENGTH;
export const jobAddressMaxLength = 30;
export const salaryMaxValue = enterpriseJobSalaryMaxValue;

export function getCityPickerValue(job: EnterpriseJobRecord | undefined): string[] | undefined {
  if (!job?.province || !job.city || !job.district) {
    return undefined;
  }

  return [job.province, job.city, job.district];
}

export function toJobDraftInput(values: JobEditorValues, fallbackJobId: string | undefined) {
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
      ? formatEnterpriseJobSalaryText(salaryRange.min, salaryRange.max, salaryRange.months)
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
    salaryText,
  };
}

export function getReadableJobsBoardError(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  const messageText = error.message.trim();
  if (
    !messageText
    || messageText === '加载失败'
    || messageText === '系统错误'
    || !/[\u4e00-\u9fff]/.test(messageText)
  ) {
    return fallback;
  }

  return messageText;
}

export function buildEnterpriseJobStatusTabItems(
  statusCounts: EnterpriseJobPostingStatusCountsDto | undefined,
) {
  const total = statusCounts
    ? Object.values(statusCounts).reduce((count, value) => count + value, 0)
    : undefined;
  const label = (text: string, count: number | undefined) => count === undefined ? text : `${text} (${count})`;

  return [
    { key: 'all', label: label('全部', total) },
    ...enterpriseJobStatusTabs.map((tab) => ({
      key: tab.key,
      label: label(
        tab.label,
        statusCounts
          ? enterpriseJobPostingStatusGroupStatuses[tab.key].reduce((count, status) => count + statusCounts[status], 0)
          : undefined,
      ),
    })),
  ];
}

export function JobAuditStatusText({ status }: { status: EnterpriseJobAuditStatus }) {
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

export function JobPublishStatusText({ status }: { status: EnterpriseJobPublishStatus }) {
  return <Typography.Text>{publishStatusMeta[status].label}</Typography.Text>;
}

export function formatJobRegion(job: EnterpriseJobRecord): string {
  const region = [job.province, job.city, job.district].filter(Boolean).join(' / ');
  return region || job.city || '待填写';
}

export function formatRichTextPreview(value: string | undefined): string {
  return value?.trim() || '暂无';
}

export function formatSalaryRange(job: EnterpriseJobRecord): string {
  if (job.salaryMode === 'negotiable' || job.salaryNegotiable) {
    return '面议';
  }
  if (job.salaryRange) {
    return formatEnterpriseJobSalaryText(job.salaryRange.min, job.salaryRange.max, job.salaryRange.months);
  }
  if (job.salaryMin !== undefined && job.salaryMax !== undefined) {
    return formatEnterpriseJobSalaryText(job.salaryMin, job.salaryMax, enterpriseJobDefaultSalaryMonths, job.salaryText);
  }

  return job.salaryText || '待填写';
}

export function canRunJobAction(job: EnterpriseJobRecord, action: EnterpriseJobAction): boolean {
  return resolveEnterpriseJobActionPermission({ job, action }).enabled;
}

export function getDisabledActionTip(job: EnterpriseJobRecord, action: EnterpriseJobAction): string | undefined {
  return resolveEnterpriseJobActionPermission({ job, action }).disabledReason;
}

export type JobActionViewModel = EnterpriseActionPermissionDecision;

export function resolveJobActionViewModel(
  job: EnterpriseJobRecord,
  action: EnterpriseJobAction,
): JobActionViewModel {
  return resolveEnterpriseJobActionPermission({ job, action });
}

export function renderJobFilterForm(input: {
  queryForm: FormInstance<JobQueryFormValues>;
  onSearch: (values: JobQueryFormValues) => void;
  onReset: () => void;
}) {
  return (
    <EnterpriseSearchCard<JobQueryFormValues>
      form={input.queryForm}
      initialValues={initialQuery}
      onFinish={input.onSearch}
    >
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="职位关键词" name="keyword">
              <Input placeholder="搜索职位名称、城市或负责人" allowClear />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
            <Form.Item label=" ">
              <Space wrap>
                <Button type="primary" htmlType="submit">查询</Button>
                <Button onClick={input.onReset}>重置</Button>
              </Space>
            </Form.Item>
          </div>
    </EnterpriseSearchCard>
  );
}

export function renderJobsTableEmpty(input: {
  activeStatus: EnterpriseJobStatusTabKey;
  submittedQuery: { keyword?: string };
}) {
  const hasSubmittedFilters = Boolean(
    input.submittedQuery.keyword?.trim()
    || input.activeStatus !== 'all',
  );

  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_DEFAULT}
      description={hasSubmittedFilters ? '暂无符合条件的职位' : '暂无职位数据'}
    />
  );
}

export function createJobColumns(input: {
  runningActionKey?: string;
  permissions: readonly EnterprisePermissionCode[];
  onAction: (action: EnterpriseJobAction, job?: EnterpriseJobRecord) => Promise<void>;
}): ColumnsType<EnterpriseJobRecord> {
  return [
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      width: 220,
      render: (title: string, row: EnterpriseJobRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{title}</Typography.Text>
          {row.auditStatus === 'rejected' && row.rejectReason ? (
            <Typography.Text type="danger">
              审核驳回原因：{row.rejectReason}
            </Typography.Text>
          ) : null}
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
      sorter: (left: EnterpriseJobRecord, right: EnterpriseJobRecord) => left.applications - right.applications,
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
      render: (status: EnterpriseJobPublishStatus) => <JobPublishStatusText status={status} />,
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
      fixed: 'right',
      width: 144,
      render: (_: unknown, row: EnterpriseJobRecord) => {
        const editAction = resolveEnterpriseJobActionPermission({ job: row, action: 'edit', permissions: input.permissions });
        const submitAction = resolveEnterpriseJobActionPermission({ job: row, action: 'submit_for_review', permissions: input.permissions });
        const publishAction = resolveEnterpriseJobActionPermission({ job: row, action: 'publish', permissions: input.permissions });
        const unpublishAction = resolveEnterpriseJobActionPermission({ job: row, action: 'unpublish', permissions: input.permissions });
        const deleteAction = resolveEnterpriseJobActionPermission({ job: row, action: 'delete', permissions: input.permissions });

        return (
          <Space direction="vertical" size={2} className="enterprise-job-actions">
            <Space size={0} wrap={false} className="enterprise-job-action-row">
              <Button type="link" onClick={() => void input.onAction('view', row)}>
                查看
              </Button>
              <Tooltip title={editAction.disabledReason}>
                <span>
                  <Button
                    type="link"
                    disabled={!editAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                    loading={isJobActionBusy(input.runningActionKey, row.jobId, 'edit')}
                    onClick={() => void input.onAction('edit', row)}
                  >
                    编辑
                  </Button>
                </span>
              </Tooltip>
            </Space>
            <Space size={0} wrap={false} className="enterprise-job-action-row">
              <Tooltip title={submitAction.disabledReason}>
                <span>
                  <Button
                    type="link"
                    disabled={!submitAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                    loading={isJobActionBusy(input.runningActionKey, row.jobId, 'submit_for_review')}
                    onClick={() => void input.onAction('submit_for_review', row)}
                  >
                    提审
                  </Button>
                </span>
              </Tooltip>
              <Tooltip title={publishAction.disabledReason}>
                <span>
                  <Button
                    type="link"
                    disabled={!publishAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                    loading={isJobActionBusy(input.runningActionKey, row.jobId, 'publish')}
                    onClick={() => void input.onAction('publish', row)}
                  >
                    上架
                  </Button>
                </span>
              </Tooltip>
            </Space>
            <Space size={0} wrap={false} className="enterprise-job-action-row">
              <Tooltip title={unpublishAction.disabledReason}>
                <span>
                  <Popconfirm
                    title="确认下架该职位？"
                    description="下架后小程序端将不再展示该职位。"
                    okText="确认下架"
                    cancelText="取消"
                    disabled={!unpublishAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                    onConfirm={() => void input.onAction('unpublish', row)}
                  >
                    <Button
                      type="link"
                      disabled={!unpublishAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                      loading={isJobActionBusy(input.runningActionKey, row.jobId, 'unpublish')}
                    >
                      下架
                    </Button>
                  </Popconfirm>
                </span>
              </Tooltip>
              <Tooltip title={deleteAction.disabledReason}>
                <span>
                  <Popconfirm
                    title="确认删除该职位？"
                    description="删除后将从职位列表移除，待审核或已上架职位不可删除。"
                    okText="确认删除"
                    cancelText="取消"
                    disabled={!deleteAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                    onConfirm={() => void input.onAction('delete', row)}
                  >
                    <Button
                      type="link"
                      danger
                      disabled={!deleteAction.enabled || isJobActionBusy(input.runningActionKey, row.jobId)}
                      loading={isJobActionBusy(input.runningActionKey, row.jobId, 'delete')}
                    >
                      删除
                    </Button>
                  </Popconfirm>
                </span>
              </Tooltip>
            </Space>
          </Space>
        );
      },
    },
  ];
}
