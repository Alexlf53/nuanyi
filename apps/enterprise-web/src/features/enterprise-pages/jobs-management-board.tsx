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
  Row,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import {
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
import { EnterpriseCountTabs } from './enterprise-count-tabs';
import {
  enterpriseJobCertificationRequiredMessage,
  resolveEnterpriseJobCertificationGate,
} from './jobs/job-management-auth';
import {
  buildEnterpriseJobEditRoute,
  ENTERPRISE_JOB_CREATE_ROUTE,
} from './jobs/job-publish-routing';
import {
  actionLabelMap,
  buildJobActionKey,
  buildPublishTabItems,
  createJobColumns,
  getReadableJobsBoardError,
  getVisibleJobs,
  initialQuery,
  JobAuditStatusText,
  JobPublishStatusText,
  type JobPublishTabKey,
  type JobQueryFormValues,
  normalizeJobQuery,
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

export function JobsManagementBoard({ session }: { session: EnterpriseSession }) {
  const router = useRouter();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<JobQueryFormValues>();
  const sessionContext = useMemo(() => createEnterpriseJobSessionContext(session), [session]);
  const [jobs, setJobs] = useState<EnterpriseJobRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: initialQuery.page, pageSize: initialQuery.pageSize, total: 0 });
  const [apiReady, setApiReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailJob, setDetailJob] = useState<EnterpriseJobRecord>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [activePublishTab, setActivePublishTab] = useState<JobPublishTabKey>('all');
  const [submittedFilters, setSubmittedFilters] = useState<JobQueryFormValues>(initialQuery);
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [canManageJobs, setCanManageJobs] = useState(false);
  const [certificationGateLoading, setCertificationGateLoading] = useState(true);

  const filteredJobs = useMemo(
    () => getVisibleJobs(jobs, activePublishTab, submittedFilters),
    [activePublishTab, jobs, submittedFilters],
  );

  const publishTabItems = useMemo(
    () => buildPublishTabItems(jobs, submittedFilters),
    [jobs, submittedFilters],
  );

  async function loadJobs(
    query: JobQueryFormValues = initialQuery,
    options: { showErrorMessage?: boolean } = {},
  ): Promise<boolean> {
    setSubmittedFilters(query);
    setLoading(true);
    setListErrorMessage(undefined);
    try {
      const result = await listEnterpriseJobs(normalizeJobQuery(query), sessionContext);
      setJobs(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
      setApiReady(result.apiReady);
      return true;
    } catch (error) {
      const readableError = getReadableJobsBoardError(error, '职位列表暂不可用，请稍后重试');
      setJobs([]);
      setPageInfo((current) => ({ ...current, total: 0 }));
      setApiReady(false);
      setListErrorMessage(readableError);
      if (options.showErrorMessage !== false) {
        messageApi.error({ key: 'jobs-load-error', content: readableError });
      }
      return false;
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
        setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
        setApiReady(result.apiReady);
        setListErrorMessage(undefined);
      })
      .catch((error) => {
        if (ignore) {
          return;
        }
        const readableError = getReadableJobsBoardError(error, '职位列表暂不可用，请稍后重试');
        setJobs([]);
        setPageInfo((current) => ({ ...current, total: 0 }));
        setApiReady(false);
        setListErrorMessage(readableError);
        messageApi.error({ key: 'jobs-load-error', content: readableError });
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
    let ignore = false;

    void resolveEnterpriseJobCertificationGate(session)
      .then((gate) => {
        if (!ignore) {
          setCanManageJobs(gate.canManageJobs);
        }
      })
      .catch(() => {
        if (!ignore) {
          setCanManageJobs(false);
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
    if (certificationGateLoading || !canManageJobs) {
      messageApi.warning(enterpriseJobCertificationRequiredMessage);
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
        if (certificationGateLoading || !canManageJobs) {
          messageApi.warning(enterpriseJobCertificationRequiredMessage);
          return;
        }

        await submitEnterpriseJobForReview(job.jobId, sessionContext);
      } else if (action === 'publish' && job) {
        setRunningActionKey(nextActionKey);
        if (certificationGateLoading || !canManageJobs) {
          messageApi.warning(enterpriseJobCertificationRequiredMessage);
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

      const refreshed = await loadJobs(submittedFilters, { showErrorMessage: false });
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

  const jobColumns = createJobColumns({ onAction: handleAction, runningActionKey });
  const currentPage = pageInfo.page;
  const total = activePublishTab === 'all' ? pageInfo.total : filteredJobs.length;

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

            <Card>
              <h1 className="sr-only">职位列表</h1>
              <div className={ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME}>
                <EnterpriseCountTabs
                  activeKey={activePublishTab}
                  items={publishTabItems}
                  onChange={(key) => {
                    setActivePublishTab(key as JobPublishTabKey);
                    void loadJobs({ ...initialQuery, ...queryForm.getFieldsValue(true) });
                  }}
                />
                <Button
                  className={ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME}
                  type="primary"
                  icon={<PlusOutlined />}
                  disabled={!apiReady || certificationGateLoading || Boolean(runningActionKey)}
                  onClick={openPublishPage}
                >
                  发布职位
                </Button>
              </div>
              <Table
                rowKey="jobId"
                columns={jobColumns}
                dataSource={filteredJobs}
                loading={loading}
                locale={{
                  emptyText: renderJobsTableEmpty({
                    activePublishTab,
                    listErrorMessage,
                    onReload: () => {
                      void loadJobs(submittedFilters);
                    },
                    submittedFilters,
                  }),
                }}
                pagination={{
                  current: currentPage,
                  pageSize: pageInfo.pageSize,
                  total: total,
                  showSizeChanger: false,
                  onChange: (page) => {
                    void loadJobs({ ...submittedFilters, page });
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
            <Typography.Text type="secondary">
              上下架：<JobPublishStatusText status={detailJob.publishStatus} />
            </Typography.Text>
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
