'use client';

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
  deliveryEducationOptions,
  deliveryExperienceOptions,
  deliveryStatusMeta,
  getEnterpriseDelivery,
  listEnterpriseDeliveries,
  type DeliveryListQuery,
  type DeliveryRecord,
  type DeliveryStatus,
} from './applications/delivery-management-adapter';

type DeliveryQueryFormValues = Omit<DeliveryListQuery, 'status'> & {
  status?: DeliveryStatus | 'all';
};

const initialQuery: DeliveryQueryFormValues = {};

const statusOptions = [
  { label: '全部', value: 'all' },
  ...Object.entries(deliveryStatusMeta).map(([value, meta]) => ({
    label: meta.label,
    value,
  })),
];

const experienceOptions = [
  { label: '全部', value: 'all' },
  ...deliveryExperienceOptions.map((value) => ({ label: value, value })),
];

const educationOptions = [
  { label: '全部', value: 'all' },
  ...deliveryEducationOptions.map((value) => ({ label: value, value })),
];

function DeliveryStatusText({ status }: { status: DeliveryStatus }) {
  const meta = deliveryStatusMeta[status];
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

export function ApplicationsManagementBoard() {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<DeliveryQueryFormValues>();
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [submittedFilters, setSubmittedFilters] = useState<DeliveryQueryFormValues>(initialQuery);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailDelivery, setDetailDelivery] = useState<DeliveryRecord>();

  const summary = useMemo(() => {
    const pending = deliveries.filter((item) => item.status === 'pending').length;
    const matched = deliveries.filter((item) => item.status === 'matched').length;
    const invited = deliveries.filter((item) => item.status === 'interview_invited').length;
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
    try {
      const result = await listEnterpriseDeliveries(query);
      setDeliveries(result.items);
    } catch {
      setDeliveries([]);
      messageApi.error('加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listEnterpriseDeliveries(initialQuery)
      .then((result) => {
        if (ignore) {
          return;
        }
        setSubmittedFilters(initialQuery);
        setDeliveries(result.items);
      })
      .catch(() => {
        if (ignore) {
          return;
        }
        setDeliveries([]);
        messageApi.error('加载失败');
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    // mock 首屏只需加载一次；后续真实 API 接入时再把 session/filter 纳入依赖。
    return () => {
      ignore = true;
    };
  }, [messageApi]);

  async function openDetailDrawer(record: DeliveryRecord) {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      setDetailDelivery(await getEnterpriseDelivery(record.deliveryId));
    } catch {
      messageApi.error('加载失败');
    } finally {
      setDetailLoading(false);
    }
  }

  function handleReservedAction(actionName: string) {
    messageApi.info(`${actionName}待接入`);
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
    { title: '学历', dataIndex: 'educationRequirement', key: 'educationRequirement', width: 112 },
    { title: '经验', dataIndex: 'experienceRequirement', key: 'experienceRequirement', width: 112 },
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
      render: (_: unknown, row: DeliveryRecord) => (
        <Space className="enterprise-delivery-action-row" size={0} wrap>
          <Button type="link" onClick={() => void openDetailDrawer(row)}>查看简历</Button>
          <Tooltip title="真实状态流转待 API 接入">
            <Button type="link" disabled onClick={() => handleReservedAction('标记合适')}>合适</Button>
          </Tooltip>
          <Tooltip title="真实状态流转待 API 接入">
            <Button type="link" disabled onClick={() => handleReservedAction('标记不合适')}>不合适</Button>
          </Tooltip>
          <Tooltip title="真实面试 API 待接入">
            <Button type="link" disabled onClick={() => handleReservedAction('邀约面试')}>邀约</Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <Flex justify="space-between" align="center" gap={16} wrap>
          <Space orientation="vertical" size={4}>
            <Typography.Title level={2} style={{ margin: 0 }}>
              简历管理
            </Typography.Title>
            <Typography.Text type="secondary">
              查看求职者投递的在线简历快照，处理状态流转将在真实 API 契约稳定后接入。
            </Typography.Text>
          </Space>
        </Flex>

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
            initialValues={{ status: 'all', experienceRequirement: 'all', educationRequirement: 'all' }}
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
                <Form.Item label="经验要求" name="experienceRequirement">
                  <Select options={experienceOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} xl={4}>
                <Form.Item label="学历要求" name="educationRequirement">
                  <Select options={educationOptions} />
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
                  description={submittedFilters === initialQuery ? '暂无简历数据' : '暂无符合条件的简历'}
                />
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
        {detailDelivery ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <DeliveryDetailSection title="基础信息">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="姓名">{detailDelivery.candidateName}</Descriptions.Item>
                <Descriptions.Item label="手机号">{detailDelivery.maskedMobile}</Descriptions.Item>
                <Descriptions.Item label="所在城市">{detailDelivery.city}</Descriptions.Item>
                <Descriptions.Item label="认证状态">{detailDelivery.certificationStatus}</Descriptions.Item>
                <Descriptions.Item label="残疾信息">{detailDelivery.disabilityInfo}</Descriptions.Item>
                <Descriptions.Item label="状态来源">{detailDelivery.statusSource}</Descriptions.Item>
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
              <Button onClick={() => setDetailOpen(false)}>关闭</Button>
              <Tooltip title="真实状态流转待 API 接入">
                <Button disabled>标记合适</Button>
              </Tooltip>
              <Tooltip title="真实状态流转待 API 接入">
                <Button disabled>标记不合适</Button>
              </Tooltip>
              <Tooltip title="真实面试 API 待接入">
                <Button type="primary" disabled>邀约面试</Button>
              </Tooltip>
            </div>
          </Space>
        ) : (
          <Empty description="暂无简历详情" />
        )}
      </Drawer>
    </>
  );
}
