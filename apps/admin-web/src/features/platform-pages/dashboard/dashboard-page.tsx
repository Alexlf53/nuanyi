'use client';

import { ClockCircleOutlined, FileSearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Col, Row, Space, Statistic, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { InfoPanel } from '../shared/info-panel';
import { PageHeaderBlock } from '../shared/page-header-block';

const { Text } = Typography;

type DashboardTask = {
  key: string;
  task: string;
  object: string;
  owner: string;
  due: string;
  priority: string;
  status: string;
};

// 工作台数据仅用于 P0 后台骨架验收，状态文案不得沉淀为真实跨端状态机。
const dashboardTasks: DashboardTask[] = [
  { key: 'd-1', task: '残疾证材料复核', object: '求职者 王明', owner: '审核一组', due: '今天 11:30', priority: '高', status: '处理中' },
  { key: 'd-2', task: '企业资质补件确认', object: '云舟科技', owner: '审核二组', due: '今天 14:00', priority: '中', status: '待跟进' },
  { key: 'd-3', task: '职位描述合规检查', object: '客服主管', owner: '内容审核', due: '今天 16:00', priority: '中', status: '待处理' },
  { key: 'd-4', task: '线索回访催办', object: '投递线索 28 条', owner: '运营客服', due: '明天 10:00', priority: '低', status: '排队中' },
  { key: 'd-5', task: '系统配置巡检', object: '审核 SLA', owner: '平台管理员', due: '明天 18:00', priority: '低', status: '未开始' },
];

const dashboardColumns: ColumnsType<DashboardTask> = [
  {
    title: '待办任务',
    dataIndex: 'task',
    render: (task, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{task}</Text>
        <Text type="secondary">{record.object}</Text>
      </Space>
    ),
  },
  { title: '负责人', dataIndex: 'owner' },
  { title: '截止时间', dataIndex: 'due' },
  {
    title: '优先级',
    dataIndex: 'priority',
    render: (priority) => <Tag color={priority === '高' ? 'red' : priority === '中' ? 'gold' : 'blue'}>{priority}</Tag>,
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Badge status="processing" text={status} />,
  },
  {
    title: '操作',
    key: 'action',
    render: () => <Button type="link">处理</Button>,
  },
];

export function DashboardPage() {
  return (
    <AdminPageShell>
      <PageHeaderBlock
        eyebrow="平台运营总览"
        title="平台工作台"
        description="聚合审核、线索、风控和配置巡检事项。当前为 ADMIN-02 前置 UI 骨架，所有数据均为 mock 展示。"
        actions={[
          <Button key="refresh" icon={<ReloadOutlined />}>刷新</Button>,
          <Button key="audit" type="primary" icon={<FileSearchOutlined />}>进入待办</Button>,
        ]}
      />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} xl={6}><Card><Statistic title="待审核任务" value={28} suffix="项" /></Card></Col>
        <Col xs={24} md={12} xl={6}><Card><Statistic title="待跟进线索" value={64} suffix="条" /></Card></Col>
        <Col xs={24} md={12} xl={6}><Card><Statistic title="超时催办" value={9} suffix="条" /></Card></Col>
        <Col xs={24} md={12} xl={6}><Card><Statistic title="高风险复核" value={2} suffix="项" styles={{ content: { color: '#D83B01' } }} /></Card></Col>
      </Row>
      <Row gutter={[16, 16]} align="stretch" className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="今日平台待办" extra={<Button type="link">查看全部</Button>} className="admin-fill-card">
            <Table columns={dashboardColumns} dataSource={dashboardTasks} pagination={false} size="middle" />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="运营提醒"
            icon={<ClockCircleOutlined />}
            items={[
              { key: 'o-1', title: '线索 SLA', detail: '12 条线索已超过 24 小时未跟进。', tag: <Tag color="gold">催办</Tag> },
              { key: 'o-2', title: '高风险复核', detail: '2 个对象需要人工确认材料和来源。', tag: <Tag color="red">复核</Tag> },
              { key: 'o-3', title: '权限留痕', detail: '角色调整必须记录原因和操作者。', tag: <Tag color="blue">日志</Tag> },
              { key: 'o-4', title: '配置巡检', detail: '审核 SLA 和通知模板等待例行确认。', tag: <Tag>检查</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
