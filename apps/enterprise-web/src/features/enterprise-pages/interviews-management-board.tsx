'use client';

import { InterviewStatus, type EnterpriseSession } from '@nuanyi/shared-kernel';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileSearchOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  VideoCameraOutlined,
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
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  message,
} from 'antd';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseInterviewSessionContext,
  executeEnterpriseInterviewAction,
  getInterviewApiFieldGapPolicy,
  getInterviewActionDescriptors,
  getInterviewActionExecutionReadiness,
  getInterviewDetail,
  getInterviewMethodLabel,
  getInterviewReinviteFormGapPolicy,
  getInterviewReadSource,
  getInterviewStatusPresentation,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  interviewMethodOptions,
  interviewRecentTimelineItems,
  interviewStatusOptions,
  isExecutableInterviewActionKey,
  listInterviewRecords,
  type InterviewActionDescriptor,
  type InterviewDetail,
  type InterviewListQuery,
  type InterviewRecord,
  type InterviewTimelineItem,
} from './interviews/interview-management-adapter';
import { PageSection } from './page-section';

const summaryIconMap = {
  today: <CalendarOutlined />,
  pending_confirmation: <ClockCircleOutlined />,
  pending_interview: <TeamOutlined />,
  reinvitable: <CheckCircleOutlined />,
} as const;

const initialQuery: InterviewListQuery = {
  status: 'all',
  method: 'all',
};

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

function InterviewDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="enterprise-delivery-detail-section">
      <Typography.Text strong className="enterprise-delivery-detail-section-title">
        {title}
      </Typography.Text>
      <div className="enterprise-delivery-detail-section-body">{children}</div>
    </section>
  );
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

  const interviewColumns = [
    {
      title: '求职者',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 144,
      render: (candidateName: string, row: InterviewRecord) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.round}</Typography.Text>
        </Space>
      ),
    },
    { title: '面试职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 156 },
    {
      title: '方式',
      dataIndex: 'method',
      key: 'method',
      width: 132,
      render: (method: InterviewRecord['method']) => (
        <Tag icon={method === 'video' ? <VideoCameraOutlined /> : undefined}>
          {getInterviewMethodLabel(method)}
        </Tag>
      ),
    },
    { title: '面试时间', dataIndex: 'scheduledAt', key: 'scheduledAt', width: 168 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: InterviewStatus) => {
        const presentation = getInterviewStatusPresentation(status);
        return <Tag color={presentation.tagColor}>{presentation.label}</Tag>;
      },
    },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
    {
      title: '操作',
      key: 'actions',
      width: 260,
      render: (_: unknown, row: InterviewRecord) => (
        <Space size={0} wrap>
          <Button type="link" icon={<FileSearchOutlined />} onClick={() => openDetailDrawer(row.interviewId)}>
            查看
          </Button>
          {renderInterviewActionButtons({
            status: row.status,
            interviewId: row.interviewId,
            messageApi,
            runningActionKey,
            onExecute: handleInterviewAction,
          })}
        </Space>
      ),
    },
  ];

  async function loadInterviews(query: InterviewListQuery = initialQuery) {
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

    void listInterviewRecords(initialQuery, sessionContext)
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
    await loadInterviews(initialQuery);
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

        <Row gutter={[16, 16]}>
          {interviewSummaries.map((item) => (
            <Col key={item.key} xs={24} md={12} xl={6}>
              <Card>
                <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={summaryIconMap[item.key]} />
              </Card>
            </Col>
          ))}
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} xl={18}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Card>
                <Form<InterviewListQuery>
                  form={queryForm}
                  layout="vertical"
                  initialValues={initialQuery}
                  onFinish={handleSearch}
                >
                  <Row gutter={[16, 0]} align="bottom">
                    <Col xs={24} lg={8}>
                      <Form.Item label="面试关键词" name="keyword">
                        <Input placeholder="搜索求职者、职位或负责人" allowClear onPressEnter={() => queryForm.submit()} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={5}>
                      <Form.Item label="面试状态" name="status">
                        <Select placeholder="全部状态" allowClear options={interviewStatusOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={5}>
                      <Form.Item label="面试方式" name="method">
                        <Select placeholder="全部方式" allowClear options={interviewMethodOptions} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} lg={6}>
                      <Form.Item label=" ">
                        <Space>
                          <Button type="primary" icon={<FileSearchOutlined />} htmlType="submit">
                            查询
                          </Button>
                          <Button icon={<ReloadOutlined />} onClick={handleReset}>
                            重置
                          </Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Card>

              <Card title="面试列表">
                <Table
                  rowKey="interviewId"
                  columns={interviewColumns}
                  dataSource={interviewRows}
                  loading={loading}
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={listErrorMessage ?? '暂无面试记录'}
                      >
                        {listErrorMessage ? (
                          <Button icon={<ReloadOutlined />} onClick={() => void loadInterviews({
                            keyword: queryForm.getFieldValue('keyword')?.trim(),
                            status: queryForm.getFieldValue('status') ?? 'all',
                            method: queryForm.getFieldValue('method') ?? 'all',
                          })}>
                            重新加载
                          </Button>
                        ) : null}
                      </Empty>
                    ),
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
                <Timeline items={buildTimelineItems(interviewRecentTimelineItems)} />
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
              <Timeline items={buildTimelineItems(detailInterview.history)} />
            </InterviewDetailSection>

            <div className="enterprise-delivery-drawer-actions">
              <Button onClick={() => setDetailOpen(false)}>关闭</Button>
              {renderInterviewActionButtons({
                status: detailInterview.status,
                interviewId: detailInterview.interviewId,
                messageApi,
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

function renderInterviewActionButtons(
  input: {
    status: InterviewStatus;
    interviewId: string;
    messageApi: ReturnType<typeof message.useMessage>[0];
    runningActionKey?: string;
    onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
  },
) {
  return getInterviewActionDescriptors(input.status).map((action) => (
    <Tooltip key={action.key} title={action.disabledReason}>
      <Button
        type={action.type ?? 'default'}
        disabled={action.disabled || Boolean(input.runningActionKey)}
        loading={input.runningActionKey === `${input.interviewId}:${action.key}`}
        onClick={() => void input.onExecute(input.interviewId, action)}
      >
        {action.label}
      </Button>
    </Tooltip>
  ));
}

function buildTimelineItems(history: InterviewTimelineItem[]) {
  return history.map((item) => {
    const presentation = getInterviewStatusPresentation(item.status);
    return {
      color: presentation.tagColor,
      icon: item.status === InterviewStatus.PendingConfirmation
        ? <ClockCircleOutlined />
        : item.status === InterviewStatus.PendingInterview
          ? <CalendarOutlined />
          : <CheckCircleOutlined />,
      content: item.occurredAt ? `${item.occurredAt} · ${item.content}` : item.content,
    };
  });
}
