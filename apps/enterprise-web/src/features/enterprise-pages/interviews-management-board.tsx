'use client';

import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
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
  Typography,
} from 'antd';

import { PageSection } from './page-section';

interface InterviewRow {
  key: string;
  candidate: string;
  job: string;
  method: string;
  scheduledAt: string;
  status: string;
  owner: string;
  round: string;
}

const interviewSummaries = [
  { title: '今日面试', value: 4, suffix: '场', icon: <CalendarOutlined /> },
  { title: '待确认', value: 3, suffix: '场', icon: <ClockCircleOutlined /> },
  { title: '本周已完成', value: 11, suffix: '场', icon: <CheckCircleOutlined /> },
  { title: '需改期', value: 2, suffix: '场', icon: <ReloadOutlined /> },
];

const interviewRows: InterviewRow[] = [
  {
    key: 'interview-1',
    candidate: '李明',
    job: '客服专员',
    method: '线上视频',
    scheduledAt: '2026-06-26 14:30',
    status: '待求职者确认',
    owner: '企业 HR',
    round: '第一轮',
  },
  {
    key: 'interview-2',
    candidate: '王珊',
    job: '仓储文员',
    method: '到店面试',
    scheduledAt: '2026-06-26 16:00',
    status: '企业待确认',
    owner: '企业管理员',
    round: '第一轮',
  },
  {
    key: 'interview-3',
    candidate: '赵晨',
    job: '数据录入',
    method: '线上视频',
    scheduledAt: '2026-06-27 10:00',
    status: '已确认',
    owner: '企业 HR',
    round: '第二轮',
  },
  {
    key: 'interview-4',
    candidate: '陈雨',
    job: '行政助理',
    method: '电话沟通',
    scheduledAt: '2026-06-27 15:30',
    status: '待改期',
    owner: '企业 HR',
    round: '第一轮',
  },
  {
    key: 'interview-5',
    candidate: '刘洋',
    job: '门店接待',
    method: '到店面试',
    scheduledAt: '2026-06-25 11:00',
    status: '已完成',
    owner: '企业管理员',
    round: '第一轮',
  },
];

const interviewStatusColorMap: Record<string, string> = {
  待求职者确认: 'processing',
  企业待确认: 'warning',
  已确认: 'success',
  待改期: 'orange',
  已完成: 'default',
};

const interviewColumns = [
  {
    title: '求职者',
    dataIndex: 'candidate',
    key: 'candidate',
    width: 144,
    render: (candidate: string, row: InterviewRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{candidate}</Typography.Text>
        <Typography.Text type="secondary">{row.round}</Typography.Text>
      </Space>
    ),
  },
  { title: '面试职位', dataIndex: 'job', key: 'job', width: 156 },
  {
    title: '方式',
    dataIndex: 'method',
    key: 'method',
    width: 132,
    render: (method: string) => <Tag icon={method === '线上视频' ? <VideoCameraOutlined /> : undefined}>{method}</Tag>,
  },
  { title: '面试时间', dataIndex: 'scheduledAt', key: 'scheduledAt', width: 168 },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 150,
    render: (status: string) => <Tag color={interviewStatusColorMap[status]}>{status}</Tag>,
  },
  { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
  {
    title: '操作',
    key: 'actions',
    width: 220,
    render: () => (
      <Space size={0} wrap>
        <Button type="link" icon={<FileSearchOutlined />}>
          查看
        </Button>
        <Button type="link" icon={<EditOutlined />}>
          改期
        </Button>
        <Button type="link">完成</Button>
      </Space>
    ),
  },
];

export function InterviewsManagementBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        breadcrumb={['企业端', '面试邀请']}
        title="面试邀请"
        description="管理面试邀约、确认、改期和完成记录，同一投递下多轮面试独立留痕。"
        primaryAction={{ label: '新建邀约', icon: <PlusOutlined /> }}
        secondaryAction={{ label: '查看日程', icon: <CalendarOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {interviewSummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={18}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card>
              <Form layout="vertical">
                <Row gutter={[16, 0]}>
                  <Col xs={24} lg={8}>
                    <Form.Item label="面试关键词">
                      <Input placeholder="搜索求职者、职位或负责人" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="面试状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'candidate_pending', label: '待求职者确认' },
                          { value: 'company_pending', label: '企业待确认' },
                          { value: 'confirmed', label: '已确认' },
                          { value: 'reschedule', label: '待改期' },
                          { value: 'done', label: '已完成' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="面试方式">
                      <Select
                        placeholder="全部方式"
                        allowClear
                        options={[
                          { value: 'video', label: '线上视频' },
                          { value: 'onsite', label: '到店面试' },
                          { value: 'phone', label: '电话沟通' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} lg={6}>
                    <Form.Item label=" ">
                      <Space>
                        <Button type="primary" icon={<FileSearchOutlined />}>
                          查询
                        </Button>
                        <Button icon={<ReloadOutlined />}>重置</Button>
                      </Space>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card title="面试列表">
              <Table
                rowKey="key"
                columns={interviewColumns}
                dataSource={interviewRows}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 1102 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="今日日程">
              <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                <Flex justify="space-between">
                  <Typography.Text>14:30 客服专员</Typography.Text>
                  <Badge status="processing" text="待确认" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>16:00 仓储文员</Typography.Text>
                  <Badge status="warning" text="企业确认" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>明日 10:00 数据录入</Typography.Text>
                  <Badge status="success" text="已确认" />
                </Flex>
              </Space>
            </Card>

            <Card title="最近动态">
              <Timeline
                items={[
                  { color: 'blue', icon: <CalendarOutlined />, content: '李明面试邀约已发送给求职者。' },
                  { color: 'orange', icon: <ClockCircleOutlined />, content: '陈雨申请改期，等待企业侧处理。' },
                  { color: 'green', icon: <TeamOutlined />, content: '刘洋面试已标记完成。' },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
