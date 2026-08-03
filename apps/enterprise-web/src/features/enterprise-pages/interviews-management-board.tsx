'use client';

import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import {
  Button,
  Card,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Tabs,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseInterviewSessionContext,
  executeEnterpriseInterviewAction,
  getInterviewActionDescriptors,
  getInterviewActionRefreshWarningMessage,
  getInterviewActionSuccessMessage,
  getInterviewDetail,
  listInterviewRecords,
  type InterviewActionDescriptor,
  type InterviewDetail,
  type InterviewListQuery,
  type InterviewListResult,
  type InterviewRecord,
  type InterviewResultFormValues,
} from './interviews/interview-management-adapter';
import {
  createInterviewColumns,
  buildInterviewStatusTabItems,
  interviewInitialQuery,
  renderInterviewFilterForm,
  renderInterviewTableEmpty,
  type InterviewStatusTabKey,
} from './interviews/interviews-management-board.config';
import { buildInterviewActionStateKey } from './interviews/interview-action-row';
import { InterviewDetailSections } from './interviews/interview-detail-sections';
import { InterviewDetailStateShell } from './interviews/interview-detail-state-shell';
import { InterviewActionRow } from './interviews/interview-action-row';
import { InterviewStatusPanel } from './interviews/interview-status-panel';
import { normalizeEnterpriseListFilter, resetEnterpriseListFilter } from './filters/enterprise-list-filter-adapter';
import { useEnterpriseListRequestSequence } from './list-request-sequence';
import { interviewStatusLabelMap, interviewStatusMeta } from '@nuanyi/shared-kernel';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import {
  getTalentSearchResume,
  type TalentSearchResumeRecord,
} from './talent-search/talent-search-resume-adapter';
import { TalentSearchResumeContent } from './talent-search/talent-search-resume-drawer';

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
  const [interviewRows, setInterviewRows] = useState<InterviewRecord[]>([]);
  const [pageInfo, setPageInfo] = useState({ page: 1, pageSize: 5, total: 0 });
  const [submittedQuery, setSubmittedQuery] = useState<InterviewListQuery>(interviewInitialQuery);
  const [statusCounts, setStatusCounts] = useState<InterviewListResult['statusCounts']>();
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailInterview, setDetailInterview] = useState<InterviewDetail>();
  const [detailResume, setDetailResume] = useState<TalentSearchResumeRecord>();
  const [detailResumeLoading, setDetailResumeLoading] = useState(false);
  const [detailResumeErrorMessage, setDetailResumeErrorMessage] = useState<string>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeInterviewId, setActiveInterviewId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();
  const [pendingResultAction, setPendingResultAction] = useState<{
    interviewId: string;
    action: InterviewActionDescriptor;
  }>();
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();
  const interviewColumns = createInterviewColumns({
    runningActionKey,
    onExecute: handleInterviewAction,
    onOpenDetail: (interviewId) => void openDetailDrawer(interviewId),
  });
  const detailCancelActions = detailInterview
    ? getInterviewActionDescriptors(detailInterview.status).filter((action) => action.key === 'cancel_invitation')
    : [];

  async function loadInterviews(query: InterviewListQuery = interviewInitialQuery) {
    const requestId = beginRequest();
    setLoading(true);
    setSubmittedQuery(query);
    setListErrorMessage(undefined);
    try {
      const result = await listInterviewRecords(query, sessionContext);
      if (!isLatestRequest(requestId)) return;
      setInterviewRows(result.items);
      setPageInfo({ page: result.page, pageSize: result.pageSize, total: result.total });
      setStatusCounts(result.statusCounts);
    } catch (error) {
      if (!isLatestRequest(requestId)) return;
      const readableError = getReadableBoardError(error, '面试列表暂不可用，请稍后重试');
      setInterviewRows([]);
      setListErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) void loadInterviews(interviewInitialQuery); });
    return () => { active = false; invalidate(); };
  }, [messageApi, sessionContext]);

  async function openDetailDrawer(interviewId: string) {
    setActiveInterviewId(interviewId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailInterview(undefined);
    setDetailResume(undefined);
    setDetailResumeErrorMessage(undefined);
    setDetailErrorMessage(undefined);
    try {
      const detail = await getInterviewDetail(interviewId, sessionContext);
      setDetailInterview(detail);
      void loadDetailResume(detail.candidateId);
    } catch (error) {
      const readableError = getReadableBoardError(error, '面试详情暂不可用，请稍后重试');
      setDetailInterview(undefined);
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  function loadDetailResume(candidateId: string) {
    setDetailResumeLoading(true);
    setDetailResume(undefined);
    setDetailResumeErrorMessage(undefined);
    return getTalentSearchResume(candidateId)
      .then(setDetailResume)
      .catch((error: Error) => setDetailResumeErrorMessage(error.message))
      .finally(() => setDetailResumeLoading(false));
  }

  async function refreshInterviewsAndDetail(nextInterviewId?: string) {
    const currentQuery: InterviewListQuery = normalizeEnterpriseListFilter({
      keyword: queryForm.getFieldValue('keyword')?.trim(),
      status: submittedQuery.status ?? 'all',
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

    if (!interview) {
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
      status: submittedQuery.status ?? 'all',
      method: values.method ?? 'all',
      page: 1,
      pageSize: pageInfo.pageSize,
    }));
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadInterviews(resetEnterpriseListFilter(interviewInitialQuery));
  }

  async function handleStatusTabChange(status: string) {
    await loadInterviews({
      ...submittedQuery,
      status: toInterviewStatusTabKey(status),
      page: 1,
    });
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        {renderInterviewFilterForm({
          queryForm,
          onSearch: (values) => void handleSearch(values),
          onReset: () => void handleReset(),
        })}

        <Card className="enterprise-list-card" title="面试列表">
          {statusCounts ? (
            <Tabs
              className="enterprise-list-tabs"
              activeKey={submittedQuery.status ?? 'all'}
              items={buildInterviewStatusTabItems(statusCounts)}
              onChange={(key) => void handleStatusTabChange(key)}
              style={{ marginBottom: 16 }}
            />
          ) : null}
          <Table
            rowKey="interviewId"
            columns={interviewColumns}
            dataSource={interviewRows}
            loading={loading}
            locale={{
              emptyText: renderInterviewTableEmpty({
                listErrorMessage,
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
        footer={detailInterview && detailCancelActions.length ? (
          <InterviewActionRow
            actions={detailCancelActions}
            interviewId={detailInterview.interviewId}
            runningActionKey={runningActionKey}
            onExecute={handleInterviewAction}
            variant="footer"
          />
        ) : null}
        onClose={() => {
          setDetailOpen(false);
          setActiveInterviewId(undefined);
          setDetailInterview(undefined);
          setDetailResume(undefined);
          setDetailResumeErrorMessage(undefined);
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
            <Tabs
              defaultActiveKey="resume"
              items={[{
                key: 'resume',
                label: '简历详情',
                children: detailResumeLoading ? <Typography.Text type="secondary">简历详情加载中...</Typography.Text> : detailResumeErrorMessage ? (
                  <Empty description={detailResumeErrorMessage}>
                    <Button onClick={() => void loadDetailResume(detailInterview.candidateId)}>重试</Button>
                  </Empty>
                ) : detailResume ? <TalentSearchResumeContent resume={detailResume} /> : <Empty description="暂无简历详情" />,
              }, {
                key: 'arrangement',
                label: '面试安排',
                children: <InterviewDetailSections detail={detailInterview} />,
              }]}
            />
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

function toInterviewStatusTabKey(value: string): InterviewStatusTabKey {
  switch (value) {
    case 'all':
    case 'pending_confirmation':
      return InterviewStatus.PendingConfirmation;
    case 'accepted':
      return InterviewStatus.Accepted;
    case 'rejected':
      return InterviewStatus.Rejected;
    case 'cancelled':
      return InterviewStatus.Cancelled;
    case 'passed':
      return InterviewStatus.Passed;
    case 'not_passed':
      return InterviewStatus.NotPassed;
    default:
      throw new Error('无效的面试状态筛选');
  }
}
