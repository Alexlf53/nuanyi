'use client';

import {
  Alert,
  Badge,
  Card,
  Col,
  Flex,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Timeline,
  Typography,
} from 'antd';
import {
  AuditOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  TeamOutlined,
} from '@ant-design/icons';

const dashboardSummaries = [
  {
    title: '待处理简历',
    value: 12,
    suffix: '份',
    icon: <TeamOutlined />,
    note: '含 3 份已查看未反馈',
  },
  {
    title: '今日面试',
    value: 4,
    suffix: '场',
    icon: <CalendarOutlined />,
    note: '2 场待求职者确认',
  },
  {
    title: '在招职位',
    value: 8,
    suffix: '个',
    icon: <FileDoneOutlined />,
    note: '3 个职位待平台审核',
  },
  {
    title: '审核提醒',
    value: 2,
    suffix: '条',
    icon: <AuditOutlined />,
    note: '含 1 条资料补充提醒',
  },
] as const;

const todoItems = [
  {
    title: '查看客服催办的简历反馈',
    description: '来自平台提醒 · 2 小时前',
    status: 'processing',
  },
  {
    title: '确认今日 14:30 线上面试',
    description: '候选人：李明 · 职位：客服专员',
    status: 'warning',
  },
  {
    title: '补充职位“仓储文员”的工作地址',
    description: '职位审核提醒 · 需重新提交',
    status: 'error',
  },
] satisfies Array<{
  title: string;
  description: string;
  status: 'success' | 'processing' | 'warning' | 'error' | 'default';
}>;

const resumeRows = [
  {
    key: '1',
    candidate: '李明',
    job: '客服专员',
    status: '待处理',
    source: '求职者投递',
    updatedAt: '10:18',
  },
  {
    key: '2',
    candidate: '王珊',
    job: '仓储文员',
    status: '已查看未反馈',
    source: '平台提醒',
    updatedAt: '09:42',
  },
  {
    key: '3',
    candidate: '赵晨',
    job: '数据录入',
    status: '面试待确认',
    source: '企业邀约',
    updatedAt: '昨天',
  },
  {
    key: '4',
    candidate: '陈雨',
    job: '行政助理',
    status: '已查看未反馈',
    source: '企业处理',
    updatedAt: '周二',
  },
];

const resumeColumns = [
  {
    title: '求职者',
    dataIndex: 'candidate',
    key: 'candidate',
  },
  {
    title: '投递职位',
    dataIndex: 'job',
    key: 'job',
  },
  {
    title: '当前状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => <Badge status="processing" text={status} />,
  },
  {
    title: '来源',
    dataIndex: 'source',
    key: 'source',
  },
  {
    title: '更新时间',
    dataIndex: 'updatedAt',
    key: 'updatedAt',
  },
];

export function DashboardSummaryCards() {
  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Alert
        showIcon
        type="info"
        title="平台提醒"
        description="有 2 条投递记录需要企业侧尽快反馈，超时后平台客服会继续跟进并保留状态历史。"
      />

      <Row gutter={[16, 16]}>
        {dashboardSummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic
                title={item.title}
                value={item.value}
                suffix={item.suffix}
                prefix={item.icon}
              />
              <Typography.Text type="secondary">{item.note}</Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="待处理简历" extra={<Typography.Link>进入简历管理</Typography.Link>}>
              <Table
                size="middle"
                rowKey="key"
                columns={resumeColumns}
                dataSource={resumeRows}
                pagination={false}
                scroll={{ x: 860 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={8}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
          <Card title="最近待办" extra={<Typography.Link>查看全部</Typography.Link>}>
            <Space orientation="vertical" size={0} style={{ width: '100%' }}>
              {todoItems.map((item) => (
                <Flex
                  key={item.title}
                  align="flex-start"
                  gap={12}
                  style={{ padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}
                >
                  <Badge status={item.status} />
                  <Space orientation="vertical" size={2}>
                    <Typography.Text strong>{item.title}</Typography.Text>
                    <Typography.Text type="secondary">{item.description}</Typography.Text>
                  </Space>
                </Flex>
              ))}
            </Space>
          </Card>

          <Card title="招聘推进">
            <Space orientation="vertical" size={18} style={{ width: '100%' }}>
              <div>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Typography.Text>简历反馈及时率</Typography.Text>
                  <Typography.Text strong>76%</Typography.Text>
                </Space>
                <Progress percent={76} status="active" />
              </div>
              <Timeline
                items={[
                  {
                    icon: <ClockCircleOutlined />,
                    content: '09:20 平台发送 2 条简历反馈提醒',
                  },
                  {
                    icon: <CheckCircleOutlined />,
                    color: 'green',
                    content: '10:15 企业 HR 已确认 1 场面试',
                  },
                  {
                    icon: <AuditOutlined />,
                    color: 'blue',
                    content: '11:30 职位审核结果待查看',
                  },
                ]}
              />
            </Space>
          </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
