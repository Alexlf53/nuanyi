'use client';

import {
  ApplicationStatus,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  FileDoneOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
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
  Table,
  Tooltip,
  Typography,
  message,
} from 'antd';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';

import {
  createEnterpriseDeliverySessionContext,
  deliveryHighestEducationOptions,
  deliveryResumeFieldLabels,
  deliveryStatusMeta,
  deliveryWorkYearsOptions,
  getEnterpriseDelivery,
  getVisibleDeliveryStatuses,
  prepareEnterpriseDeliveryAction,
  resolveDeliveryStatusMeta,
  listEnterpriseDeliveries,
  type DeliveryActionType,
  type DeliveryListQuery,
  type DeliveryRecord,
  type DeliveryStatus,
  type VisibleDeliveryStatus,
} from './applications/delivery-management-adapter';

type DeliveryQueryFormValues = Omit<DeliveryListQuery, 'status'> & {
  status?: VisibleDeliveryStatus | 'all';
};

const initialQuery: DeliveryQueryFormValues = {};

const statusOptions = [
  { label: '全部', value: 'all' },
  ...getVisibleDeliveryStatuses().map((value) => ({
    label: deliveryStatusMeta[value].label,
    value,
  })),
];

const experienceOptions = [
  ...deliveryWorkYearsOptions.map((value) => ({ label: value, value })),
];

const educationOptions = [
  ...deliveryHighestEducationOptions.map((value) => ({ label: value, value })),
];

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

function buildDeliveryActionKey(deliveryId: string, actionType: DeliveryActionType) {
  return `${deliveryId}:${actionType}`;
}

function isDeliveryActionBusy(runningActionKey: string | undefined, deliveryId: string, actionType?: DeliveryActionType) {
  if (!runningActionKey) {
    return false;
  }

  return actionType
    ? runningActionKey === buildDeliveryActionKey(deliveryId, actionType)
    : runningActionKey.startsWith(`${deliveryId}:`);
}

function shouldShowDeliveryActionInfo(messageText: string) {
  return messageText.includes('待 API')
    || messageText.includes('需开启')
    || messageText.includes('当前状态暂不可执行该操作');
}

function DeliveryStatusText({ status }: { status: DeliveryStatus }) {
  const meta = resolveDeliveryStatusMeta(status);
  return (
    <Space size={6}>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: 999,
          background: meta.color,
        }}
      />
      <Typography.Text>{meta.label}</Typography.Text>
    </Space>
  );
}

function DeliveryDetailSection({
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

export function ApplicationsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<DeliveryQueryFormValues>();
  const sessionContext = useMemo(() => createEnterpriseDeliverySessionContext(session), [session]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [submittedFilters, setSubmittedFilters] = useState<DeliveryQueryFormValues>(initialQuery);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailDelivery, setDetailDelivery] = useState<DeliveryRecord>();
  const [listErrorMessage, setListErrorMessage] = useState<string>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [activeDeliveryId, setActiveDeliveryId] = useState<string>();
  const [runningActionKey, setRunningActionKey] = useState<string>();

  const summary = useMemo(() => {
    const pending = deliveries.filter((item) => item.status === ApplicationStatus.Submitted).length;
    const matched = deliveries.filter((item) => item.status === ApplicationStatus.SuitablePendingInvite).length;
    const invited = deliveries.filter((item) => item.status === ApplicationStatus.InterviewInvited).length;
    return {
      total: deliveries.length,
      pending,
      matched,
      invited,
    };
  }, [deliveries]);

  async function loadDeliveries(query: DeliveryQueryFormValues = initialQuery) {
    setSubmittedFilters(query);
    setLoading(true);
    setListErrorMessage(undefined);
    try {
      const result = await listEnterpriseDeliveries(query, sessionContext);
      setDeliveries(result.items);
    } catch (error) {
      const readableError = getReadableBoardError(error, '简历列表暂不可用，请稍后重试');
      setDeliveries([]);
      setListErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listEnterpriseDeliveries(initialQuery, sessionContext)
      .then((result) => {
        if (ignore) {
          return;
        }
        setSubmittedFilters(initialQuery);
        setListErrorMessage(undefined);
        setDeliveries(result.items);
      })
      .catch((error) => {
        if (ignore) {
          return;
        }
        const readableError = getReadableBoardError(error, '简历列表暂不可用，请稍后重试');
        setDeliveries([]);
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

  async function openDetailDrawerById(deliveryId: string) {
    setActiveDeliveryId(deliveryId);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailDelivery(undefined);
    setDetailErrorMessage(undefined);
    try {
      setDetailDelivery(await getEnterpriseDelivery(deliveryId, sessionContext));
    } catch (error) {
      const readableError = getReadableBoardError(error, '简历详情暂不可用，请稍后重试');
      setDetailDelivery(undefined);
      setDetailErrorMessage(readableError);
      messageApi.error(readableError);
    } finally {
      setDetailLoading(false);
    }
  }

  async function openDetailDrawer(record: DeliveryRecord) {
    await openDetailDrawerById(record.deliveryId);
  }

  async function handleDeliveryAction(record: DeliveryRecord, actionType: DeliveryActionType) {
    if (runningActionKey) {
      return;
    }

    const actionKey = buildDeliveryActionKey(record.deliveryId, actionType);
    setRunningActionKey(actionKey);
    try {
      const feedback = await prepareEnterpriseDeliveryAction(record, actionType, sessionContext);
      if (feedback.ok) {
        messageApi.success(feedback.message);
      } else if (shouldShowDeliveryActionInfo(feedback.message)) {
        messageApi.info(feedback.message);
      } else {
        messageApi.warning(feedback.message);
      }

      if (feedback.actionExecuted) {
        await loadDeliveries(submittedFilters);
        if (detailOpen && activeDeliveryId === record.deliveryId) {
          setDetailErrorMessage(undefined);
          setDetailDelivery(feedback.detail ?? await getEnterpriseDelivery(record.deliveryId, sessionContext));
        }
      }
    } finally {
      setRunningActionKey(undefined);
    }
  }

  async function handleSearch(values: DeliveryQueryFormValues) {
    await loadDeliveries(values);
  }

  async function handleReset() {
    queryForm.resetFields();
    await loadDeliveries(initialQuery);
  }

  const columns = [
    {
      title: '求职者姓名',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 150,
      render: (candidateName: string, row: DeliveryRecord) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.maskedMobile}</Typography.Text>
        </Space>
      ),
    },
    { title: '投递职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 160 },
    { title: '城市', dataIndex: 'city', key: 'city', width: 180 },
    { title: deliveryResumeFieldLabels.resumeEducation, dataIndex: 'resumeEducation', key: 'resumeEducation', width: 112 },
    { title: deliveryResumeFieldLabels.resumeExperience, dataIndex: 'resumeExperience', key: 'resumeExperience', width: 112 },
    { title: '投递时间', dataIndex: 'submittedAt', key: 'submittedAt', width: 172 },
    {
      title: '当前状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: DeliveryStatus) => <DeliveryStatusText status={status} />,
    },
    { title: '最近更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 172 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right' as const,
      width: 210,
      render: (_: unknown, row: DeliveryRecord) => {
        const actionAvailability = row.availableActions;
        return (
          <Space className="enterprise-delivery-action-row" size={0} wrap>
            <Button type="link" onClick={() => void openDetailDrawer(row)}>查看简历</Button>
            <Tooltip title={actionAvailability.mark_suitable.reason ?? '真实状态流转待 API 接入'}>
              <Button
                type="link"
                disabled={!actionAvailability.mark_suitable.enabled || isDeliveryActionBusy(runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(runningActionKey, row.deliveryId, 'mark_suitable')}
                onClick={() => void handleDeliveryAction(row, 'mark_suitable')}
              >
                合适
              </Button>
            </Tooltip>
            <Tooltip title={actionAvailability.mark_not_suitable.reason ?? '真实状态流转待 API 接入'}>
              <Button
                type="link"
                disabled={!actionAvailability.mark_not_suitable.enabled || isDeliveryActionBusy(runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(runningActionKey, row.deliveryId, 'mark_not_suitable')}
                onClick={() => void handleDeliveryAction(row, 'mark_not_suitable')}
              >
                不合适
              </Button>
            </Tooltip>
            <Tooltip title={actionAvailability.invite_interview.reason ?? '真实面试 API 待接入'}>
              <Button
                type="link"
                disabled={!actionAvailability.invite_interview.enabled || isDeliveryActionBusy(runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(runningActionKey, row.deliveryId, 'invite_interview')}
                onClick={() => void handleDeliveryAction(row, 'invite_interview')}
              >
                邀约
              </Button>
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12} xl={6}>
            <Card>
              <Flex align="center" justify="space-between">
                <Space orientation="vertical" size={2}>
                  <Typography.Text type="secondary">收到简历</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.total}</Typography.Title>
                </Space>
                <TeamOutlined style={{ color: '#1677ff', fontSize: 24 }} />
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12} xl={6}>
            <Card>
              <Flex align="center" justify="space-between">
                <Space orientation="vertical" size={2}>
                  <Typography.Text type="secondary">待处理</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.pending}</Typography.Title>
                </Space>
                <FileSearchOutlined style={{ color: '#d48806', fontSize: 24 }} />
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12} xl={6}>
            <Card>
              <Flex align="center" justify="space-between">
                <Space orientation="vertical" size={2}>
                  <Typography.Text type="secondary">合适待邀约</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.matched}</Typography.Title>
                </Space>
                <CheckCircleOutlined style={{ color: '#389e0d', fontSize: 24 }} />
              </Flex>
            </Card>
          </Col>
          <Col xs={24} md={12} xl={6}>
            <Card>
              <Flex align="center" justify="space-between">
                <Space orientation="vertical" size={2}>
                  <Typography.Text type="secondary">已邀约面试</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.invited}</Typography.Title>
                </Space>
                <CalendarOutlined style={{ color: '#531dab', fontSize: 24 }} />
              </Flex>
            </Card>
          </Col>
        </Row>

        <Card>
          <Form<DeliveryQueryFormValues>
            form={queryForm}
            layout="vertical"
            initialValues={{ status: 'all' }}
            onFinish={(values) => void handleSearch(values)}
          >
            <Row gutter={[12, 0]} align="bottom">
              <Col xs={24} md={12} xl={5}>
                <Form.Item label="职位名称" name="jobTitle">
                  <Input placeholder="输入职位名称" allowClear onPressEnter={() => queryForm.submit()} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12} xl={5}>
                <Form.Item label="求职者姓名" name="candidateName">
                  <Input placeholder="输入求职者姓名" allowClear onPressEnter={() => queryForm.submit()} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} xl={4}>
                <Form.Item label="投递状态" name="status">
                  <Select options={statusOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} xl={4}>
                <Form.Item label={deliveryResumeFieldLabels.resumeExperience} name="resumeExperience">
                  <Select allowClear placeholder={`全部${deliveryResumeFieldLabels.resumeExperience}`} options={experienceOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} xl={4}>
                <Form.Item label={deliveryResumeFieldLabels.resumeEducation} name="resumeEducation">
                  <Select allowClear placeholder={`全部${deliveryResumeFieldLabels.resumeEducation}`} options={educationOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} xl={2}>
                <Form.Item label=" ">
                  <Space.Compact>
                    <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>查询</Button>
                    <Button icon={<ReloadOutlined />} onClick={() => void handleReset()} />
                  </Space.Compact>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>

        <Card title="收到的简历">
          <Table
            rowKey="deliveryId"
            columns={columns}
            dataSource={deliveries}
            loading={loading}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={listErrorMessage ?? (submittedFilters === initialQuery ? '暂无简历数据' : '暂无符合条件的简历')}
                >
                  {listErrorMessage ? (
                    <Button icon={<ReloadOutlined />} onClick={() => void loadDeliveries(submittedFilters)}>
                      重新加载
                    </Button>
                  ) : null}
                </Empty>
              ),
            }}
            pagination={{ pageSize: 10, showSizeChanger: false, total: deliveries.length }}
            scroll={{ x: 1418 }}
          />
        </Card>
      </Space>

      <Drawer
        title={
          <Flex justify="space-between" align="center" gap={16} wrap>
            <Typography.Text strong>简历详情</Typography.Text>
            {detailDelivery ? <DeliveryStatusText status={detailDelivery.status} /> : null}
          </Flex>
        }
        open={detailOpen}
        width={760}
        destroyOnHidden
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
      >
        {detailLoading ? null : detailErrorMessage ? (
          <Empty
            description={detailErrorMessage}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            {activeDeliveryId ? (
              <Button icon={<ReloadOutlined />} onClick={() => void openDetailDrawerById(activeDeliveryId)}>
                重试加载
              </Button>
            ) : null}
          </Empty>
        ) : detailDelivery ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <DeliveryDetailSection title="基础信息">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="姓名">{detailDelivery.candidateName}</Descriptions.Item>
                <Descriptions.Item label="手机号">{detailDelivery.maskedMobile}</Descriptions.Item>
                <Descriptions.Item label="所在城市">{detailDelivery.city}</Descriptions.Item>
                <Descriptions.Item label="认证状态">{detailDelivery.certificationStatus}</Descriptions.Item>
                <Descriptions.Item label="残疾信息">{detailDelivery.disabilityInfo}</Descriptions.Item>
                <Descriptions.Item label="状态来源">{detailDelivery.statusSource}</Descriptions.Item>
                <Descriptions.Item label="简历匹配状态">
                  <DeliveryStatusText status={detailDelivery.status} />
                </Descriptions.Item>
                <Descriptions.Item label="面试状态">
                  {detailDelivery.interviewState?.label ?? '未进入面试流程'}
                </Descriptions.Item>
                <Descriptions.Item label="状态说明" span={2}>
                  {detailDelivery.statusNote ?? '当前仅展示企业端可见的简历匹配状态；平台线索跟进状态不在企业端本地驱动。'}
                </Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="求职期望">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="期望职位">{detailDelivery.expectedPosition}</Descriptions.Item>
                <Descriptions.Item label="期望城市">{detailDelivery.expectedCity}</Descriptions.Item>
                <Descriptions.Item label="期望薪资">{detailDelivery.expectedSalary}</Descriptions.Item>
                <Descriptions.Item label="技能标签">{detailDelivery.skills.join('、')}</Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="经历摘要">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="教育经历">{detailDelivery.educationSummary}</Descriptions.Item>
                <Descriptions.Item label="工作经历">{detailDelivery.workSummary}</Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="无障碍适配">
              <Typography.Text>{detailDelivery.accessibilityTags.join('、') || '暂无'}</Typography.Text>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="附件简历">
              <Flex align="center" justify="space-between" gap={12} wrap>
                <Space>
                  <FileDoneOutlined />
                  <Typography.Text>{detailDelivery.attachmentResumeName ?? '暂无附件简历'}</Typography.Text>
                </Space>
                <Button disabled icon={<EyeOutlined />}>预览待接入</Button>
              </Flex>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="投递职位信息">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="投递职位">{detailDelivery.jobTitle}</Descriptions.Item>
                <Descriptions.Item label="职位城市">{detailDelivery.jobCity}</Descriptions.Item>
                <Descriptions.Item label="职位薪资">{detailDelivery.jobSalary}</Descriptions.Item>
                <Descriptions.Item label="投递时间">{detailDelivery.submittedAt}</Descriptions.Item>
                <Descriptions.Item label="最近更新">{detailDelivery.updatedAt}</Descriptions.Item>
                <Descriptions.Item label="负责人">{detailDelivery.owner}</Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>

            <DeliveryDetailSection title="联系方式与备注">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="联系方式">{detailDelivery.contactVisibilityNote}</Descriptions.Item>
                <Descriptions.Item label="最近备注">{detailDelivery.latestNote}</Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>

            <div className="enterprise-delivery-drawer-actions">
              {(() => {
                const actionAvailability = detailDelivery.availableActions;
                return (
                  <>
                    <Button onClick={() => setDetailOpen(false)}>关闭</Button>
                    <Tooltip title={actionAvailability.mark_suitable.reason ?? '真实状态流转待 API 接入'}>
                      <Button
                        disabled={!actionAvailability.mark_suitable.enabled || isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId)}
                        loading={isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId, 'mark_suitable')}
                        onClick={() => void handleDeliveryAction(detailDelivery, 'mark_suitable')}
                      >
                        标记合适
                      </Button>
                    </Tooltip>
                    <Tooltip title={actionAvailability.mark_not_suitable.reason ?? '真实状态流转待 API 接入'}>
                      <Button
                        disabled={!actionAvailability.mark_not_suitable.enabled || isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId)}
                        loading={isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId, 'mark_not_suitable')}
                        onClick={() => void handleDeliveryAction(detailDelivery, 'mark_not_suitable')}
                      >
                        标记不合适
                      </Button>
                    </Tooltip>
                    <Tooltip title={actionAvailability.invite_interview.reason ?? '真实面试 API 待接入'}>
                      <Button
                        type="primary"
                        disabled={!actionAvailability.invite_interview.enabled || isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId)}
                        loading={isDeliveryActionBusy(runningActionKey, detailDelivery.deliveryId, 'invite_interview')}
                        onClick={() => void handleDeliveryAction(detailDelivery, 'invite_interview')}
                      >
                        邀约面试
                      </Button>
                    </Tooltip>
                  </>
                );
              })()}
            </div>
          </Space>
        ) : (
          <Empty description="暂无简历详情" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Drawer>
    </>
  );
}
