'use client';

import { InterviewStatus, type EnterpriseSession } from '@nuanyi/shared-kernel';
import {
  CalendarOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Drawer,
  Empty,
  Flex,
  Form,
  Row,
  Space,
  Table,
  Tag,
  Timeline,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseInterviewSessionContext,
  executeEnterpriseInterviewAction,
  getInterviewApiFieldGapPolicy,
  getInterviewActionExecutionReadiness,
  getInterviewDetail,
  getInterviewMethodLabel,
  getInterviewReinviteFormGapPolicy,
  getInterviewReadSource,
  getInterviewStatusPresentation,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  interviewRecentTimelineItems,
  isExecutableInterviewActionKey,
  listInterviewRecords,
  type InterviewActionDescriptor,
  type InterviewDetail,
  type InterviewListQuery,
  type InterviewRecord,
} from './interviews/interview-management-adapter';
import {
  buildInterviewTimelineItems,
  createInterviewColumns,
  InterviewDetailSection,
  interviewInitialQuery,
  renderInterviewActionButtons,
  renderInterviewFilterForm,
  renderInterviewSummaryCards,
  renderInterviewTableEmpty,
} from './interviews/interviews-management-board.config';
import { PageSection } from './page-section';

function getReadableBoardError(error: unknown, fallback: string) {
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

function shouldShowInterviewActionInfo(messageText: string) {
  return messageText.includes('待 API')
    || messageText.includes('需开启')
    || messageText.includes('当前状态暂不可执行该操作')
    || messageText.includes('等待求职者确认');
}

export function InterviewsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<InterviewListQuery>();
  const sessionContext = useMemo(() => createEnterpriseInterviewSessionContext(session), [session]);
  const fieldGapPolicy = useMemo(() => getInterviewApiFieldGapPolicy(), []);
  const reinviteFormGapPolicy = useMemo(() => getInterviewReinviteFormGapPolicy(), []);
  const [interviewRows, setInterviewRows] = useState<InterviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailInterview, setDetailInterview] = useState<InterviewDetail>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeInterviewId, setActiveInterviewId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();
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
    setListErrorMessage(undefined);
    try {
      setInterviewRows(await listInterviewRecords(query, sessionContext));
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
        setInterviewRows(result);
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
    const currentQuery: InterviewListQuery = {
      keyword: queryForm.getFieldValue('keyword')?.trim(),
      status: queryForm.getFieldValue('status') ?? 'all',
      method: queryForm.getFieldValue('method') ?? 'all',
    };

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

    const actionStateKey = `${interviewId}:${action.key}`;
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

      messageApi.success(feedback.message);
      await refreshInterviewsAndDetail(feedback.nextInterviewId ?? interviewId);
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSearch(values: InterviewListQuery) {
    await loadInterviews({
      keyword: values.keyword?.trim(),
      status: values.status ?? 'all',
      method: values.method ?? 'all',
    });
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadInterviews(interviewInitialQuery);
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <PageSection
          breadcrumb={['企业端', '面试邀请']}
          title="面试邀请"
          description={`按统一面试状态口径管理邀约、确认、待面试、完成和结果展示；当前读取来源为${getInterviewReadSource() === 'api' ? '面试读 API' : 'adapter mock 兜底'}，写动作${actionExecutionReadiness.canExecute ? '已接入真实 API' : `需开启 ${actionExecutionReadiness.envKey} 后接入真实 API`}。`}
          primaryAction={{ label: '新建邀约', icon: <PlusOutlined /> }}
          secondaryAction={{ label: '查看日程', icon: <CalendarOutlined /> }}
        />

        {renderInterviewSummaryCards(interviewSummaries)}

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
                      onReload: () => void loadInterviews({
                        keyword: queryForm.getFieldValue('keyword')?.trim(),
                        status: queryForm.getFieldValue('status') ?? 'all',
                        method: queryForm.getFieldValue('method') ?? 'all',
                      }),
                    }),
                  }}
                  pagination={{ pageSize: 5, showSizeChanger: false }}
                  scroll={{ x: 1160 }}
                />
              </Card>
            </Space>
          </Col>

          <Col xs={24} xl={6}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Card title="今日日程">
                <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                  {todayAgenda.map((record) => {
                    const presentation = getInterviewStatusPresentation(record.status);
                    return (
                      <Flex key={record.interviewId} justify="space-between" align="center" gap={12}>
                        <Typography.Text>
                          {record.scheduledAt.slice(11, 16)} {record.jobTitle}
                        </Typography.Text>
                        <Badge status={presentation.badgeStatus} text={presentation.label} />
                      </Flex>
                    );
                  })}
                  {!todayAgenda.length ? (
                    <Typography.Text type="secondary">今日暂无面试安排</Typography.Text>
                  ) : null}
                </Space>
              </Card>

              <Card title="最近动态">
                <Timeline items={buildInterviewTimelineItems(interviewRecentTimelineItems)} />
              </Card>
            </Space>
          </Col>
        </Row>
      </Space>

      <Drawer
        title={
          <Flex justify="space-between" align="center" gap={16} wrap>
            <Typography.Text strong>面试详情</Typography.Text>
            {detailInterview ? (
              <Tag color={getInterviewStatusPresentation(detailInterview.status).tagColor}>
                {getInterviewStatusPresentation(detailInterview.status).label}
              </Tag>
            ) : null}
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
        {detailLoading ? (
          <Typography.Text type="secondary">面试详情加载中...</Typography.Text>
        ) : detailErrorMessage ? (
          <Empty description={detailErrorMessage} image={Empty.PRESENTED_IMAGE_SIMPLE}>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => void (activeInterviewId
                ? openDetailDrawer(activeInterviewId)
                : refreshInterviewsAndDetail())}
            >
              重试加载
            </Button>
          </Empty>
        ) : detailInterview ? (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <InterviewDetailSection title="基础信息">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="求职者">{detailInterview.candidateName}</Descriptions.Item>
                <Descriptions.Item label="面试轮次">{detailInterview.round}</Descriptions.Item>
                <Descriptions.Item label="面试职位">{detailInterview.jobTitle}</Descriptions.Item>
                <Descriptions.Item label="所属企业">{detailInterview.companyName}</Descriptions.Item>
                <Descriptions.Item label="负责人">{detailInterview.owner}</Descriptions.Item>
                <Descriptions.Item label="面试官">{detailInterview.interviewerName}</Descriptions.Item>
                <Descriptions.Item label="面试状态">
                  {getInterviewStatusPresentation(detailInterview.status).label}
                </Descriptions.Item>
                <Descriptions.Item label="状态说明">{detailInterview.statusDescription}</Descriptions.Item>
              </Descriptions>
              <Typography.Text type="secondary">
                API 未独立提供面试轮次、负责人、独立面试官名时，当前会显示低噪音兜底文案，例如“{fieldGapPolicy.roundLabelFallback}”或“{fieldGapPolicy.ownerLabelFallback}”。
              </Typography.Text>
            </InterviewDetailSection>

            <InterviewDetailSection title="面试安排">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="面试时间">{detailInterview.scheduledAt}</Descriptions.Item>
                <Descriptions.Item label="面试方式">{getInterviewMethodLabel(detailInterview.method)}</Descriptions.Item>
                <Descriptions.Item label="地点/链接" span={2}>
                  {detailInterview.locationLabel}
                </Descriptions.Item>
                <Descriptions.Item label="联系人">{detailInterview.contactName}</Descriptions.Item>
                <Descriptions.Item label="联系电话">{detailInterview.contactPhone}</Descriptions.Item>
              </Descriptions>
            </InterviewDetailSection>

            <InterviewDetailSection title="备注与跟进">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="面试备注">{detailInterview.remark}</Descriptions.Item>
                <Descriptions.Item label="最近动态">{detailInterview.latestNote}</Descriptions.Item>
              </Descriptions>
              {detailInterview.status === InterviewStatus.Rejected
                || detailInterview.status === InterviewStatus.Cancelled
                || detailInterview.status === InterviewStatus.Expired
                || detailInterview.status === InterviewStatus.Passed
                || detailInterview.status === InterviewStatus.NotPassed ? (
                  <Typography.Text type="secondary">{reinviteFormGapPolicy.summary}</Typography.Text>
                ) : null}
            </InterviewDetailSection>

            <InterviewDetailSection title="状态历史">
              <Timeline items={buildInterviewTimelineItems(detailInterview.history)} />
            </InterviewDetailSection>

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
        ) : (
          <Empty description="暂无面试详情" />
        )}
      </Drawer>
    </>
  );
}
