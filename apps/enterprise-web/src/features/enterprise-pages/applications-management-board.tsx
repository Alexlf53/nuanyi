'use client';

import {
  CalendarOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  FileSearchOutlined,
  MessageOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserSwitchOutlined,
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

interface ApplicationRow {
  key: string;
  candidate: string;
  job: string;
  city: string;
  source: string;
  status: string;
  owner: string;
  updatedAt: string;
}

const applicationSummaries = [
  { title: '待处理简历', value: 12, suffix: '份', icon: <TeamOutlined /> },
  { title: '待邀面试', value: 5, suffix: '份', icon: <CalendarOutlined /> },
  { title: '平台提醒', value: 3, suffix: '条', icon: <MessageOutlined /> },
  { title: '今日已反馈', value: 9, suffix: '份', icon: <CheckCircleOutlined /> },
];

const applicationRows: ApplicationRow[] = [
  {
    key: 'app-1',
    candidate: '李明',
    job: '客服专员',
    city: '杭州',
    source: '求职者投递',
    status: '待处理',
    owner: '企业 HR',
    updatedAt: '2026-06-26 10:18',
  },
  {
    key: 'app-2',
    candidate: '王珊',
    job: '仓储文员',
    city: '苏州',
    source: '平台提醒',
    status: '已查看未反馈',
    owner: '企业 HR',
    updatedAt: '2026-06-26 09:42',
  },
  {
    key: 'app-3',
    candidate: '赵晨',
    job: '数据录入',
    city: '上海',
    source: '企业邀约',
    status: '面试待确认',
    owner: '企业管理员',
    updatedAt: '2026-06-25 18:20',
  },
  {
    key: 'app-4',
    candidate: '陈雨',
    job: '行政助理',
    city: '南京',
    source: '求职者投递',
    status: '继续处理中',
    owner: '企业 HR',
    updatedAt: '2026-06-25 15:08',
  },
  {
    key: 'app-5',
    candidate: '刘洋',
    job: '门店接待',
    city: '宁波',
    source: '平台推荐',
    status: '已反馈',
    owner: '企业管理员',
    updatedAt: '2026-06-24 16:36',
  },
];

const applicationStatusColorMap: Record<string, string> = {
  待处理: 'processing',
  已查看未反馈: 'warning',
  面试待确认: 'blue',
  继续处理中: 'default',
  已反馈: 'success',
};

const applicationColumns = [
  {
    title: '求职者',
    dataIndex: 'candidate',
    key: 'candidate',
    width: 150,
    render: (candidate: string, row: ApplicationRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{candidate}</Typography.Text>
        <Typography.Text type="secondary">{row.city}</Typography.Text>
      </Space>
    ),
  },
  { title: '投递职位', dataIndex: 'job', key: 'job', width: 160 },
  { title: '来源', dataIndex: 'source', key: 'source', width: 132 },
  {
    title: '当前状态',
    dataIndex: 'status',
    key: 'status',
    width: 152,
    render: (status: string) => <Tag color={applicationStatusColorMap[status]}>{status}</Tag>,
  },
  { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
  {
    title: '操作',
    key: 'actions',
    width: 220,
    render: () => (
      <Space size={0} wrap>
        <Button type="link" icon={<EyeOutlined />}>
          查看
        </Button>
        <Button type="link" icon={<CalendarOutlined />}>
          邀请面试
        </Button>
        <Button type="link">反馈</Button>
      </Space>
    ),
  },
];

export function ApplicationsManagementBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        breadcrumb={['企业端', '简历管理']}
        title="简历管理"
        description="查看投递简历、处理反馈待办，并跟进平台提醒的状态历史。"
        primaryAction={{ label: '批量反馈', icon: <MessageOutlined /> }}
        secondaryAction={{ label: '导出列表', icon: <FileSearchOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {applicationSummaries.map((item) => (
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
                    <Form.Item label="简历关键词">
                      <Input placeholder="搜索求职者、职位或城市" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="处理状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'pending', label: '待处理' },
                          { value: 'viewed', label: '已查看未反馈' },
                          { value: 'interview', label: '面试待确认' },
                          { value: 'done', label: '已反馈' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="负责人">
                      <Select
                        placeholder="全部负责人"
                        allowClear
                        options={[
                          { value: 'admin', label: '企业管理员' },
                          { value: 'hr', label: '企业 HR' },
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

            <Card title="简历列表">
              <Table
                rowKey="key"
                columns={applicationColumns}
                dataSource={applicationRows}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 1114 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="处理提醒">
              <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                <Flex justify="space-between">
                  <Typography.Text>超 24 小时未反馈</Typography.Text>
                  <Badge count={3} />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>待确认面试</Typography.Text>
                  <Badge count={2} color="blue" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>平台催办</Typography.Text>
                  <Badge count={1} color="orange" />
                </Flex>
              </Space>
            </Card>

            <Card title="最近处理">
              <Timeline
                items={[
                  { color: 'blue', icon: <UserSwitchOutlined />, content: '10:18 李明简历进入待处理。' },
                  { color: 'orange', icon: <MessageOutlined />, content: '09:42 王珊简历收到平台反馈提醒。' },
                  { color: 'green', icon: <CheckCircleOutlined />, content: '昨天 刘洋简历已完成企业反馈。' },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
