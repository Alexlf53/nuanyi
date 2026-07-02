'use client';

import {
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Row,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  defaultRegisteredAddress,
  defaultRegisteredRegion,
} from './company/company-onboarding-constants';
import {
  createEnterpriseJobSessionContext,
  deleteEnterpriseJob,
  enterpriseJobDefaultSalaryMonths,
  getEnterpriseJob,
  listEnterpriseJobs,
  publishEnterpriseJob,
  saveEnterpriseJobDraft,
  submitEnterpriseJobForReview,
  unpublishEnterpriseJob,
  type EnterpriseJobAction,
  type EnterpriseJobRecord,
} from './jobs/job-management-adapter';
import { EnterpriseCountTabs } from './enterprise-count-tabs';
import { canManageEnterpriseJobs } from './jobs/job-management-auth';
import {
  actionLabelMap,
  buildPublishTabItems,
  createJobColumns,
  getCityPickerValue,
  getVisibleJobs,
  initialQuery,
  JobAuditStatusText,
  type JobEditorValues,
  type JobPublishTabKey,
  type JobQueryFormValues,
  normalizeJobQuery,
  publishStatusMeta,
  renderJobFilterForm,
  renderJobsTableEmpty,
  salaryMaxValue,
  toJobDraftInput,
} from './jobs-management-board.config';
import {
  JobDetailDrawerContent,
  JobEditorFormContent,
} from './jobs-management-board.dialogs';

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
    () => getVisibleJobs(jobs, activePublishTab, submittedFilters),
    [activePublishTab, jobs, submittedFilters],
  );

  const publishTabItems = useMemo(
    () => buildPublishTabItems(jobs, submittedFilters),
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

  const jobColumns = createJobColumns({ onAction: handleAction });

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <Row gutter={[16, 16]} align="stretch">
        <Col span={24}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            {renderJobFilterForm({
              queryForm,
              onSearch: (values) => {
                void loadJobs({ ...initialQuery, ...values });
              },
              onReset: () => {
                queryForm.resetFields();
                setActivePublishTab('all');
                setSubmittedFilters(initialQuery);
                void loadJobs(initialQuery);
              },
            })}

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
                  emptyText: renderJobsTableEmpty({ hasLoadError }),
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
            <Button onClick={handleSaveDraft} loading={saving}>
              保存草稿
            </Button>
            <Button type="primary" onClick={handleSubmitReviewFromEditor} loading={saving}>
              提审
            </Button>
          </Space>
        )}
      >
        <JobEditorFormContent
          editorForm={editorForm}
          salaryNegotiable={salaryNegotiable}
          onInsertTemplate={insertDescriptionTemplate}
          validateSalaryValue={validateSalaryValue}
          validateSalaryRangeMax={validateSalaryRangeMax}
        />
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
        <JobDetailDrawerContent detailJob={detailJob} />
      </Drawer>
    </Space>
  );
}
