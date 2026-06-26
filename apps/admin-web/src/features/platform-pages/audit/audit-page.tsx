'use client';

import { CheckCircleOutlined, ExportOutlined, FilterOutlined, SearchOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { PageHeaderBlock } from '../shared/page-header-block';

const { Text } = Typography;

type AuditRow = {
  key: string;
  type: string;
  subject: string;
  applicant: string;
  submittedAt: string;
  risk: string;
  status: string;
};

// 审核状态和风险标签仅为 UI mock；真实状态、色调和流程规则必须回到公共底座维护。
const auditRows: AuditRow[] = [
  { key: 'a-1', type: '残疾证审核', subject: '残疾证照片与编号核验', applicant: '王明', submittedAt: '今天 09:42', risk: '低风险', status: '待审核' },
  { key: 'a-2', type: '企业资质', subject: '营业执照与招聘授权书', applicant: '云舟科技', submittedAt: '今天 10:18', risk: '高风险', status: '人工复核' },
  { key: 'a-3', type: '职位发布', subject: '客服主管职位描述', applicant: '上海益行服务', submittedAt: '昨天 16:30', risk: '低风险', status: '待审核' },
  { key: 'a-4', type: '资料补件', subject: '实名信息补充材料', applicant: '李晓华', submittedAt: '昨天 15:12', risk: '中风险', status: '待处理' },
  { key: 'a-5', type: '企业资质', subject: '对公账号与联系人确认', applicant: '惠通人力', submittedAt: '周三 11:08', risk: '中风险', status: '补件中' },
];

const auditColumns: ColumnsType<AuditRow> = [
  {
    title: '审核任务',
    dataIndex: 'subject',
    render: (subject, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{subject}</Text>
        <Text type="secondary">{record.type}</Text>
      </Space>
    ),
  },
  { title: '对象', dataIndex: 'applicant' },
  { title: '提交时间', dataIndex: 'submittedAt' },
  {
    title: '风险',
    dataIndex: 'risk',
    render: (risk) => <Tag color={risk === '高风险' ? 'red' : risk === '中风险' ? 'gold' : 'green'}>{risk}</Tag>,
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Badge status="processing" text={status} />,
  },
  {
    title: '操作',
    key: 'action',
    render: () => <Space><Button type="link">查看</Button><Button type="link">处理</Button></Space>,
  },
];

export function AuditPage() {
  return (
    <AdminPageShell>
      <PageHeaderBlock
        eyebrow="审核中心"
        title="审核任务列表"
        description="覆盖残疾证、企业资质、职位发布和补件材料的审核队列。当前仅为后台列表页骨架。"
        actions={[
          <Button key="export" icon={<ExportOutlined />}>导出队列</Button>,
          <Button key="assign" type="primary" icon={<UserSwitchOutlined />}>批量分配</Button>,
        ]}
      />
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="对象 / 任务 / 编号" /></Form.Item>
        <Form.Item label="类型"><Select placeholder="全部类型" options={[{ value: 'all', label: '全部类型' }, { value: 'cert', label: '残疾证审核' }, { value: 'company', label: '企业资质' }]} /></Form.Item>
        <Form.Item label="风险"><Select placeholder="全部风险" options={[{ value: 'all', label: '全部风险' }, { value: 'high', label: '高风险' }, { value: 'mid', label: '中风险' }]} /></Form.Item>
        <Form.Item><Button icon={<FilterOutlined />}>筛选</Button></Form.Item>
        <Form.Item><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="审核任务" className="admin-fill-card">
            <Table columns={auditColumns} dataSource={auditRows} pagination={false} size="middle" />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="处理规范"
            icon={<CheckCircleOutlined />}
            items={[
              { key: 'r-1', title: '材料一致性', detail: '姓名、证件号和附件必须逐项核对。', tag: <Tag color="blue">必查</Tag> },
              { key: 'r-2', title: '高风险复核', detail: '命中高风险时必须二次确认来源。', tag: <Tag color="red">复核</Tag> },
              { key: 'r-3', title: '补件说明', detail: '驳回或补件需要写清楚可执行原因。', tag: <Tag color="gold">文案</Tag> },
              { key: 'r-4', title: '操作留痕', detail: '审核结论、处理人和时间需要完整记录。', tag: <Tag>留痕</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
