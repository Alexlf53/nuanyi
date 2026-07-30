'use client';

import {
  PlusOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Modal,
  Row,
  Space,
  Table,
  Tabs,
  message,
} from 'antd';
import type { Key } from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  EnterprisePermissionCode,
  type EnterpriseJobPostingStatusCountsDto,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';

import {
  batchPublishEnterpriseJobs,
  createEnterpriseJobSessionContext,
  deleteEnterpriseJob,
  getEnterpriseJob,
  listEnterpriseJobs,
  publishEnterpriseJob,
  submitEnterpriseJobForReview,
  unpublishEnterpriseJob,
  type EnterpriseJobAction,
  type EnterpriseJobRecord,
} from './jobs/job-management-adapter';
import {
  enterpriseJobCertificationRequiredMessage,
  canOpenEnterpriseJobPublish,
  resolveEnterpriseJobCertificationGate,
} from './jobs/job-management-auth';
import { resolveEnterpriseJobActionPermission } from './enterprise-action-permission-facade';
import {
  buildEnterpriseJobEditRoute,
  ENTERPRISE_JOB_CREATE_ROUTE,
} from './jobs/job-publish-routing';
import {
  actionLabelMap,
  buildJobActionKey,
  buildEnterpriseJobStatusTabItems,
  canCreateEnterpriseJob,
  canSelectEnterpriseJobForBatchPublish,
  createJobColumns,
  initialQuery,
  JobAuditStatusText,
  JobPublishStatusText,
  getEnterpriseJobBatchPublishResultMessage,
  type JobQueryFormValues,
  type EnterpriseJobStatusTabKey,
  renderJobFilterForm,
  renderJobsTableEmpty,
} from './jobs-management-board.config';
import {
  JobDetailDrawerContent,
} from './jobs-management-board.dialogs';
import {
  ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME,
  ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME,
} from './filters/enterprise-filter-layout';
import { useEnterpriseListRequestSequence } from './list-request-sequence';
import { getEnterpriseListRequestErrorToast } from '../enterprise-session/enterprise-api-error';

function buildJobsQuery(values: JobQueryFormValues, statusGroup: EnterpriseJobStatusTabKey) {
  const keyword = values.keyword?.trim();
  return {
    ...initialQuery,
    ...(keyword ? { keyword } : {}),
    ...(statusGroup === 'all' ? {} : { statusGroup }),
  };
}

export function JobsManagementBoard({ session }: { session: EnterpriseSession }) {
  const router = useRouter();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const [queryForm] = Form.useForm<JobQueryFormValues>();
  const sessionContext = useMemo(() => createEnterpriseJobSessionContext(session), [session]);
  const [jobs, setJobs] = useState<EnterpriseJobRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: initialQuery.page, pageSize: initialQuery.pageSize, total: 0 });
  const [statusCounts, setStatusCounts] = useState<EnterpriseJobPostingStatusCountsDto>();
  const [activeStatus, setActiveStatus] = useState<EnterpriseJobStatusTabKey>('all');
  const [apiReady, setApiReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailJob, setDetailJob] = useState<EnterpriseJobRecord>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState(buildJobsQuery({}, 'all'));
  const [selectedJobKeys, setSelectedJobKeys] = useState<Key[]>([]);
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [canManageJobs, setCanManageJobs] = useState(false);
  const [certificationGateLoading, setCertificationGateLoading] = useState(true);
  const [certificationGateError, setCertificationGateError] = useState<string>();
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();


  async function loadJobs(
    query = initialQuery,
    options: { showErrorMessage?: boolean } = {},
  ): Promise<boolean> {
    const requestId = beginRequest();
    setSubmittedQuery(query);
    setLoading(true);
    try {
      const result = await listEnterpriseJobs(query, sessionContext);
      if (!isLatestRequest(requestId)) return false;
      setJobs(result.items);
      setSelectedJobKeys((keys) => keys.filter((key) => {
        const job = result.items.find((item) => item.jobId === key);
        return job ? canSelectEnterpriseJobForBatchPublish(job, session.permissions) : false;
      }));
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
      setStatusCounts(result.statusCounts);
      setApiReady(result.apiReady);
      return true;
    } catch (error) {
      if (!isLatestRequest(requestId)) return false;
      setJobs([]);
      setPageInfo((current) => ({ ...current, total: 0 }));
      setStatusCounts(undefined);
      setApiReady(false);
      const toastMessage = getEnterpriseListRequestErrorToast(error);
      if (options.showErrorMessage !== false && toastMessage) {
        messageApi.error({ key: 'jobs-load-error', content: toastMessage });
      }
      return false;
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void loadJobs(initialQuery); });
    return () => { active = false; invalidate(); };
  }, [messageApi, sessionContext]);

  useEffect(() => {
    let ignore = false;

    void resolveEnterpriseJobCertificationGate(session)
      .then((gate) => {
        if (!ignore) {
          setCanManageJobs(gate.canManageJobs);
          setCertificationGateError(undefined);
        }
      })
      .catch((error) => {
        if (!ignore) {
          setCertificationGateError(error instanceof Error ? error.message : '公司认证状态暂不可用，请稍后重试。');
        }
      })
      .finally(() => {
        if (!ignore) {
          setCertificationGateLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [session]);

  function openPublishPage() {
    if (!canCreateEnterpriseJob(session.permissions)) {
      messageApi.warning('当前账号暂无此操作权限，请联系管理员。');
      return;
    }

    if (certificationGateLoading || certificationGateError || !canManageJobs) {
      messageApi.warning(certificationGateError ?? enterpriseJobCertificationRequiredMessage);
      return;
    }

    router.push(ENTERPRISE_JOB_CREATE_ROUTE);
  }

  function openEditPage(job: EnterpriseJobRecord) {
    router.push(buildEnterpriseJobEditRoute(job.jobId));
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

  async function handleAction(action: EnterpriseJobAction, job?: EnterpriseJobRecord) {
    if (job && runningActionKey && action !== 'view' && action !== 'edit') {
      return;
    }

    const nextActionKey = job ? buildJobActionKey(job.jobId, action) : undefined;
    try {
      if (job) {
        const actionPermission = resolveEnterpriseJobActionPermission({
          job,
          action,
          permissions: session.permissions,
        });
        if (!actionPermission.enabled) {
          messageApi.warning(actionPermission.disabledReason ?? '当前账号暂无此操作权限，请联系管理员。');
          return;
        }
      } else if (action === 'save_draft' && !session.permissions.includes(EnterprisePermissionCode.JobCreate)) {
        messageApi.warning('当前账号暂无此操作权限，请联系管理员。');
        return;
      }

      if (action === 'view' && job) {
        await openDetailDrawer(job);
        return;
      } else if (action === 'edit' && job) {
        openEditPage(job);
        return;
      } else if (action === 'save_draft') {
        openPublishPage();
        return;
      } else if (action === 'submit_for_review' && job) {
        setRunningActionKey(nextActionKey);
        if (certificationGateLoading || certificationGateError || !canManageJobs) {
          messageApi.warning(certificationGateError ?? enterpriseJobCertificationRequiredMessage);
          return;
        }

        await submitEnterpriseJobForReview(job.jobId, sessionContext);
      } else if (action === 'publish' && job) {
        setRunningActionKey(nextActionKey);
        if (certificationGateLoading || certificationGateError || !canManageJobs) {
          messageApi.warning(certificationGateError ?? enterpriseJobCertificationRequiredMessage);
          return;
        }

        await publishEnterpriseJob(job.jobId, sessionContext);
      } else if (action === 'unpublish' && job) {
        setRunningActionKey(nextActionKey);
        await unpublishEnterpriseJob(job.jobId, sessionContext);
      } else if (action === 'delete' && job) {
        setRunningActionKey(nextActionKey);
        await deleteEnterpriseJob(job.jobId, sessionContext);
      }

      const refreshed = await loadJobs(submittedQuery, { showErrorMessage: false });
      if (!refreshed) {
        messageApi.warning(getJobActionRefreshWarning(action));
        return;
      }

      messageApi.success(getJobActionSuccessMessage(action));
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '职位操作暂不可用');
    } finally {
      if (nextActionKey) {
        setRunningActionKey(undefined);
      }
    }
  }

  const selectedPublishableJobs = jobs.filter(
    (job) => selectedJobKeys.includes(job.jobId) && canSelectEnterpriseJobForBatchPublish(job, session.permissions),
  );
  const batchPublishRunning = runningActionKey === 'batch-publish';

  async function handleBatchPublish(jobIds: string[]) {
    if (certificationGateLoading || certificationGateError || !canManageJobs) {
      messageApi.warning(certificationGateError ?? enterpriseJobCertificationRequiredMessage);
      return;
    }

    setRunningActionKey('batch-publish');
    try {
      const result = await batchPublishEnterpriseJobs(
        jobIds,
        sessionContext,
      );
      setSelectedJobKeys([]);

      const refreshed = await loadJobs(submittedQuery, { showErrorMessage: false });
      if (!refreshed) {
        messageApi.warning('批量上架已执行，但列表刷新失败，请稍后重试。');
        return;
      }

      const resultMessage = getEnterpriseJobBatchPublishResultMessage(result.items);
      messageApi[resultMessage.type](resultMessage.content);
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '批量上架暂不可用');
    } finally {
      setRunningActionKey(undefined);
    }
  }

  function openBatchPublishConfirm() {
    const jobIds = selectedPublishableJobs.map((job) => job.jobId);

    modalApi.confirm({
      title: '确认批量上架职位？',
      content: `上架后，所选 ${selectedPublishableJobs.length} 个职位将向求职者展示。`,
      okText: '批量上架',
      cancelText: '取消',
      centered: true,
      onOk: () => handleBatchPublish(jobIds),
    });
  }

  const jobColumns = createJobColumns({ onAction: handleAction, permissions: session.permissions, runningActionKey });
  const currentPage = pageInfo.page;
  const total = pageInfo.total;

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      {modalContextHolder}
      <Row gutter={[16, 16]} align="stretch">
        <Col span={24}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            {renderJobFilterForm({
              queryForm,
              onSearch: (values) => {
                void loadJobs(buildJobsQuery(values, activeStatus));
              },
              onReset: () => {
                queryForm.resetFields();
                setActiveStatus('all');
                void loadJobs(initialQuery);
              },
            })}

            <Card className="enterprise-list-card">
              <h1 className="sr-only">职位列表</h1>
              <div className={ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME}>
                <Tabs
                  className="enterprise-list-tabs"
                  activeKey={activeStatus}
                  items={buildEnterpriseJobStatusTabItems(statusCounts)}
                  onChange={(key) => {
                    const statusGroup = key as EnterpriseJobStatusTabKey;
                    setActiveStatus(statusGroup);
                    void loadJobs(buildJobsQuery(queryForm.getFieldsValue(), statusGroup));
                  }}
                />
                <Space>
                  <Button
                    loading={batchPublishRunning}
                    disabled={
                      selectedPublishableJobs.length === 0
                      || batchPublishRunning
                      || !apiReady
                      || certificationGateLoading
                      || Boolean(certificationGateError)
                      || !canManageJobs
                    }
                    onClick={openBatchPublishConfirm}
                  >
                    {selectedPublishableJobs.length > 0 ? `批量上架（${selectedPublishableJobs.length}）` : '批量上架'}
                  </Button>
                  <Button
                    className={ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME}
                    type="primary"
                    icon={<PlusOutlined />}
                    disabled={!canOpenEnterpriseJobPublish({
                      apiReady,
                      certificationGateLoading,
                      certificationGateError,
                      canManageJobs,
                      permissions: session.permissions,
                      actionRunning: Boolean(runningActionKey),
                    })}
                    onClick={openPublishPage}
                  >
                    发布职位
                  </Button>
                </Space>
              </div>
              <Table
                rowKey="jobId"
                rowSelection={{
                  selectedRowKeys: selectedJobKeys,
                  onChange: setSelectedJobKeys,
                  getCheckboxProps: (job) => ({
                    disabled: batchPublishRunning || !canSelectEnterpriseJobForBatchPublish(job, session.permissions),
                  }),
                }}
                columns={jobColumns}
                dataSource={jobs}
                loading={loading}
                locale={{
                  emptyText: renderJobsTableEmpty({
                    activeStatus,
                    submittedQuery,
                  }),
                }}
                pagination={{
                  current: currentPage,
                  pageSize: pageInfo.pageSize,
                  total: total,
                  showSizeChanger: false,
                  onChange: (page) => {
                    void loadJobs({ ...submittedQuery, page });
                  },
                }}
                scroll={{ x: 1336 }}
              />
            </Card>
          </Space>
        </Col>
      </Row>

      <Drawer
        title="职位详情"
        width={560}
        open={detailOpen}
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
        extra={detailJob ? (
          <Space size={16} wrap>
            <JobAuditStatusText status={detailJob.auditStatus} />
            <JobPublishStatusText status={detailJob.publishStatus} />
          </Space>
        ) : null}
      >
        <JobDetailDrawerContent detailJob={detailJob} />
      </Drawer>
    </Space>
  );
}

function getJobActionSuccessMessage(action: EnterpriseJobAction) {
  switch (action) {
    case 'submit_for_review':
      return '已提交平台审核，请等待审核结果。';
    case 'publish':
      return '职位已上架，可继续在企业端查看和管理。';
    case 'unpublish':
      return '职位已下架，可继续修改后再上架。';
    case 'delete':
      return '职位已删除。';
    default:
      return `${actionLabelMap[action]}成功`;
  }
}

function getJobActionRefreshWarning(action: EnterpriseJobAction) {
  switch (action) {
    case 'submit_for_review':
      return '已提交平台审核，但列表刷新失败，请稍后重试。';
    case 'publish':
      return '职位已上架，但列表刷新失败，请稍后重试。';
    case 'unpublish':
      return '职位已下架，但列表刷新失败，请稍后重试。';
    case 'delete':
      return '职位已删除，但列表刷新失败，请稍后重试。';
    default:
      return '操作已执行，列表刷新失败，请稍后重试。';
  }
}
