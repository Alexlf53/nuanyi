'use client';

import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import {
  CalendarOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseInterviewSessionContext,
  executeEnterpriseInterviewAction,
  getInterviewApiFieldGapPolicy,
  getInterviewActionExecutionReadiness,
  getInterviewActionRefreshWarningMessage,
  getInterviewActionSuccessMessage,
  getInterviewDetail,
  getInterviewReinviteFormGapPolicy,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  interviewRecentTimelineItems,
  isExecutableInterviewActionKey,
  listInterviewRecords,
  type InterviewActionDescriptor,
  type InterviewDetail,
  type InterviewListQuery,
  type InterviewRecord,
  type InterviewResultFormValues,
} from './interviews/interview-management-adapter';
import {
  createInterviewColumns,
  interviewInitialQuery,
  renderInterviewActionButtons,
  renderInterviewFilterForm,
  renderInterviewSummaryCards,
  renderInterviewTableEmpty,
} from './interviews/interviews-management-board.config';
import { InterviewAgendaPanel } from './interviews/interview-agenda-panel';
import { buildInterviewActionStateKey } from './interviews/interview-action-row';
import { InterviewDetailSections } from './interviews/interview-detail-sections';
import { InterviewDetailStateShell } from './interviews/interview-detail-state-shell';
import { InterviewStatusPanel } from './interviews/interview-status-panel';
import { InterviewTimelinePanel } from './interviews/interview-timeline-panel';
import { normalizeEnterpriseListFilter, resetEnterpriseListFilter } from './filters/enterprise-list-filter-adapter';
import { PageSection } from './page-section';
import { interviewStatusLabelMap, interviewStatusMeta } from '@nuanyi/shared-kernel';

function getReadableBoardError(error: unknown, defaultMessage: string) {
  if (!(error instanceof Error)) {
    return defaultMessage;
  }

  const messageText = error.message.trim();
  if (
    !messageText
    || messageText === '加载失败'
    || messageText === '系统错误'
    || !/[\u4e00-\u9fff]/.test(messageText)
  ) {
    return defaultMessage;
  }

  return messageText;
}

function shouldShowInterviewActionInfo(messageText: string) {
  return messageText.includes('功能准备中')
    || messageText.includes('当前状态暂不可执行该操作')
    || messageText.includes('等待求职者确认');
}

function applyInterviewStatusFeedback(
  rows: InterviewRecord[],
  interviewId: string,
  nextStatus: InterviewRecord['status'],
) {
  return rows.map((row) => (
    row.interviewId === interviewId
      ? {
        ...row,
        status: nextStatus,
        latestActionSummary: interviewStatusMeta[nextStatus].description,
      }
      : row
  ));
}

function applyInterviewDetailStatusFeedback(
  detail: InterviewDetail | undefined,
  interviewId: string,
  nextStatus: InterviewRecord['status'],
) {
  if (!detail || detail.interviewId !== interviewId) {
    return detail;
  }

  return {
    ...detail,
    status: nextStatus,
    statusDescription: interviewStatusMeta[nextStatus].description,
    latestNote: `面试状态已更新为${interviewStatusLabelMap[nextStatus]}。`,
  };
}

export function InterviewsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<InterviewListQuery>();
  const [resultForm] = Form.useForm<InterviewResultFormValues>();
  const sessionContext = useMemo(() => createEnterpriseInterviewSessionContext(session), [session]);
  const fieldGapPolicy = useMemo(() => getInterviewApiFieldGapPolicy(), []);
  const reinviteFormGapPolicy = useMemo(() => getInterviewReinviteFormGapPolicy(), []);
  const [interviewRows, setInterviewRows] = useState<InterviewRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 5, total: 0 });
  const [submittedQuery, setSubmittedQuery] = useState<InterviewListQuery>(interviewInitialQuery);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailInterview, setDetailInterview] = useState<InterviewDetail>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeInterviewId, setActiveInterviewId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [pendingResultAction, setPendingResultAction] = useState<{
    interviewId: string;
    action: InterviewActionDescriptor;
  }>();
  const actionExecutionReadiness = useMemo(() => getInterviewActionExecutionReadiness(), []);

  const interviewSummaries = useMemo(() => getInterviewSummaryMetrics(interviewRows), [interviewRows]);
  const todayAgenda = useMemo(() => getTodayInterviewAgenda(interviewRows), [interviewRows]);

  const interviewColumns = createInterviewColumns({
    runningActionKey,
    onExecute: handleInterviewAction,
    onOpenDetail: (interviewId) => void openDetailDrawer(interviewId),
  });

  async function loadInterviews(query: InterviewListQuery = interviewInitialQuery) {
    setLoading(true);
    setSubmittedQuery(query);
    setListErrorMessage(undefined);
    try {
      const result = await listInterviewRecords(query, sessionContext);
      setInterviewRows(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
    } catch (error) {
      const readableError = getReadableBoardError(error, '面试列表暂不可用，请稍后重试');
      setInterviewRows([]);
      setListErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listInterviewRecords(interviewInitialQuery, sessionContext)
      .then((result) => {
        if (ignore) {
          return;
        }
        setListErrorMessage(undefined);
        setInterviewRows(result.items);
        setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
      })
      .catch((error) => {
        if (ignore) {
          return;
        }
        const readableError = getReadableBoardError(error, '面试列表暂不可用，请稍后重试');
        setInterviewRows([]);
        setListErrorMessage(readableError);
        messageApi.error(readableError);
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

  async function openDetailDrawer(interviewId: string) {
    setActiveInterviewId(interviewId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailInterview(undefined);
    setDetailErrorMessage(undefined);
    try {
      setDetailInterview(await getInterviewDetail(interviewId, sessionContext));
    } catch (error) {
      const readableError = getReadableBoardError(error, '面试详情暂不可用，请稍后重试');
      setDetailInterview(undefined);
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  async function refreshInterviewsAndDetail(nextInterviewId?: string) {
    const currentQuery: InterviewListQuery = normalizeEnterpriseListFilter({
      keyword: queryForm.getFieldValue('keyword')?.trim(),
      status: queryForm.getFieldValue('status') ?? 'all',
      method: queryForm.getFieldValue('method') ?? 'all',
      page: pageInfo.page,
      pageSize: pageInfo.pageSize,
    });

    await loadInterviews(currentQuery);

    const interviewId = nextInterviewId ?? activeInterviewId ?? detailInterview?.interviewId;
    if (!detailOpen || !interviewId) {
      return;
    }

    setDetailLoading(true);
    try {
      setDetailInterview(await getInterviewDetail(interviewId, sessionContext));
      setActiveInterviewId(interviewId);
      setDetailErrorMessage(undefined);
    } catch (error) {
      const readableError = getReadableBoardError(error, '面试详情暂不可用，请稍后重试');
      setDetailInterview(undefined);
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleInterviewAction(interviewId: string, action: InterviewActionDescriptor) {
    if (runningActionKey) {
      return;
    }

    if (action.key === 'mark_passed' || action.key === 'mark_not_passed') {
      resultForm.resetFields();
      setPendingResultAction({ interviewId, action });
      return;
    }

    if (!isExecutableInterviewActionKey(action.key)) {
      messageApi.info(action.disabledReason);
      return;
    }

    const interview =
      interviewRows.find((item) => item.interviewId === interviewId)
      ?? (detailInterview && detailInterview.interviewId === interviewId
        ? { interviewId: detailInterview.interviewId, status: detailInterview.status }
        : undefined);

    if (!interview) {
      messageApi.error('面试记录暂不可用');
      return;
    }

    const actionStateKey = buildInterviewActionStateKey(interviewId, action);
    setRunningActionKey(actionStateKey);

    try {
      const feedback = await executeEnterpriseInterviewAction(interview, action.key, sessionContext);
      if (!feedback.ok) {
        if (shouldShowInterviewActionInfo(feedback.message)) {
          messageApi.info(feedback.message);
        } else {
          messageApi.warning(feedback.message);
        }
        return;
      }

      if (feedback.interviewStatus) {
        setInterviewRows((currentRows) => applyInterviewStatusFeedback(currentRows, interviewId, feedback.interviewStatus!));
        setDetailInterview((currentDetail) => applyInterviewDetailStatusFeedback(currentDetail, interviewId, feedback.interviewStatus!));
      }

      try {
        await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId);
      } catch {
        messageApi.warning(getInterviewActionRefreshWarningMessage(action.key));
        return;
      }

      messageApi.success(getInterviewActionSuccessMessage(action.key));
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSubmitInterviewResult() {
    if (!pendingResultAction || runningActionKey) {
      return;
    }

    const values = await resultForm.validateFields();
    const { interviewId, action } = pendingResultAction;
    const interview =
      interviewRows.find((item) => item.interviewId === interviewId)
      ?? (detailInterview && detailInterview.interviewId === interviewId
        ? { interviewId: detailInterview.interviewId, status: detailInterview.status }
        : undefined);

    if (!interview || !isExecutableInterviewActionKey(action.key)) {
      messageApi.error('面试记录暂不可用');
      return;
    }

    const actionStateKey = buildInterviewActionStateKey(interviewId, action);
    setRunningActionKey(actionStateKey);

    try {
      const feedback = await executeEnterpriseInterviewAction(interview, action.key, sessionContext, values);
      if (!feedback.ok) {
        messageApi.warning(shouldShowInterviewActionInfo(feedback.message) ? feedback.message : feedback.message);
        return;
      }

      if (feedback.interviewStatus) {
        setInterviewRows((currentRows) => applyInterviewStatusFeedback(currentRows, interviewId, feedback.interviewStatus!));
        setDetailInterview((currentDetail) => applyInterviewDetailStatusFeedback(currentDetail, interviewId, feedback.interviewStatus!));
      }

      try {
        await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId);
      } catch {
        messageApi.warning(getInterviewActionRefreshWarningMessage(action.key));
        return;
      }

      setPendingResultAction(undefined);
      resultForm.resetFields();
      messageApi.success(getInterviewActionSuccessMessage(action.key));
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSearch(values: InterviewListQuery) {
    await loadInterviews(normalizeEnterpriseListFilter({
      keyword: values.keyword?.trim(),
      status: values.status ?? 'all',
      method: values.method ?? 'all',
      page: 1,
      pageSize: pageInfo.pageSize,
    }));
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadInterviews(resetEnterpriseListFilter(interviewInitialQuery));
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <PageSection
          title="面试邀请"
          description="按统一面试状态口径管理邀约、确认、待面试、完成和结果展示。"
          primaryAction={{ label: '新建邀约', icon: <PlusOutlined /> }}
          secondaryAction={{ label: '查看日程', icon: <CalendarOutlined /> }}
        />

        {listErrorMessage ? null : renderInterviewSummaryCards(interviewSummaries)}

        <Row gutter={[16, 16]}>
          <Col xs={24} xl={18}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              {renderInterviewFilterForm({
                queryForm,
                onSearch: (values) => void handleSearch(values),
                onReset: () => void handleReset(),
              })}

              <Card title="面试列表">
                <Table
                  rowKey="interviewId"
                  columns={interviewColumns}
                  dataSource={interviewRows}
                  loading={loading}
                  locale={{
                    emptyText: renderInterviewTableEmpty({
                      listErrorMessage,
                      onReload: () => void loadInterviews(submittedQuery),
                    }),
                  }}
                  pagination={{
                    current: pageInfo.page,
                    pageSize: pageInfo.pageSize,
                    total: pageInfo.total,
                    showSizeChanger: false,
                    onChange: (page) => void loadInterviews({ ...submittedQuery, page }),
                  }}
                  scroll={{ x: 1160 }}
                />
              </Card>
            </Space>
          </Col>

          <Col xs={24} xl={6}>
            {listErrorMessage ? (
              <Card title="面试日程">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="面试数据暂不可用，请重新加载后查看日程和动态">
                  <Button onClick={() => void loadInterviews(interviewInitialQuery)}>
                    重新加载
                  </Button>
                </Empty>
              </Card>
            ) : (
              <Space orientation="vertical" size={16} style={{ width: '100%' }}>
                <InterviewAgendaPanel records={todayAgenda} />

                <Card title="最近动态">
                  <InterviewTimelinePanel items={interviewRecentTimelineItems} />
                </Card>
              </Space>
            )}
          </Col>
        </Row>
      </Space>

      <Drawer
        title={
          <Flex justify="space-between" align="center" gap={16} wrap>
            <Typography.Text strong>面试详情</Typography.Text>
            {detailInterview ? <InterviewStatusPanel status={detailInterview.status} variant="title" /> : null}
          </Flex>
        }
        open={detailOpen}
        width={760}
        destroyOnHidden
        onClose={() => {
          setDetailOpen(false);
          setActiveInterviewId(undefined);
          setDetailInterview(undefined);
          setDetailErrorMessage(undefined);
        }}
      >
        <InterviewDetailStateShell
          loading={detailLoading}
          errorMessage={detailErrorMessage}
          emptyMessage={detailInterview ? undefined : '暂无面试详情'}
          onRetry={() => void (activeInterviewId
            ? openDetailDrawer(activeInterviewId)
            : refreshInterviewsAndDetail())}
        >
          {detailInterview ? (
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <InterviewDetailSections
                detail={detailInterview}
                fieldGapPolicy={fieldGapPolicy}
                reinviteFormGapPolicy={reinviteFormGapPolicy}
              />

              <div className="enterprise-delivery-drawer-actions">
                <Button onClick={() => setDetailOpen(false)}>关闭</Button>
                {renderInterviewActionButtons({
                  status: detailInterview.status,
                  interviewId: detailInterview.interviewId,
                  runningActionKey,
                  onExecute: handleInterviewAction,
                })}
              </div>
            </Space>
          ) : null}
        </InterviewDetailStateShell>
      </Drawer>

      <Modal
        title={pendingResultAction?.action.label}
        open={Boolean(pendingResultAction)}
        confirmLoading={Boolean(runningActionKey && pendingResultAction)}
        okText="提交结果"
        cancelText="取消"
        destroyOnHidden
        onOk={() => void handleSubmitInterviewResult()}
        onCancel={() => {
          if (runningActionKey) {
            return;
          }
          setPendingResultAction(undefined);
          resultForm.resetFields();
        }}
      >
        <Form form={resultForm} layout="vertical">
          <Form.Item
            label="结果备注"
            name="remark"
            rules={[{ max: 200, message: '备注请控制在 200 字以内' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="可补充面试判断，未填写时将仅记录结果。"
              showCount
              maxLength={200}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
