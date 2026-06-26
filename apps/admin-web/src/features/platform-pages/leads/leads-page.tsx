'use client';

import { ExportOutlined, FilterOutlined, PlusOutlined, SearchOutlined, TeamOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { PageHeaderBlock } from '../shared/page-header-block';

const { Text } = Typography;

type LeadRow = {
  key: string;
  candidate: string;
  job: string;
  company: string;
  source: string;
  followUp: string;
  status: string;
};

// 线索来源和跟进状态仅支撑页面验收；真实线索流转不得在平台页面内硬编码。
const leadRows: LeadRow[] = [
  { key: 'l-1', candidate: '王明', job: '行政文员', company: '云舟科技', source: '主动投递', followUp: '今天 13:30', status: '待回访' },
  { key: 'l-2', candidate: '赵敏', job: '客服专员', company: '益行服务', source: '平台代录', followUp: '今天 15:00', status: '企业待反馈' },
  { key: 'l-3', candidate: '李晓华', job: '仓储助理', company: '惠通人力', source: '主动投递', followUp: '明天 10:00', status: '求职者待确认' },
  { key: 'l-4', candidate: '陈峰', job: '数据标注员', company: '星桥智能', source: '运营推荐', followUp: '明天 14:00', status: '待分配' },
  { key: 'l-5', candidate: '周宁', job: '前台接待', company: '安平物业', source: '主动投递', followUp: '周一 09:30', status: '已催办' },
];

const leadColumns: ColumnsType<LeadRow> = [
  {
    title: '求职者',
    dataIndex: 'candidate',
    render: (candidate, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{candidate}</Text>
        <Text type="secondary">{record.source}</Text>
      </Space>
    ),
  },
  { title: '投递职位', dataIndex: 'job' },
  { title: '企业', dataIndex: 'company' },
  { title: '下次跟进', dataIndex: 'followUp' },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Tag color={status.includes('催办') ? 'gold' : 'blue'}>{status}</Tag>,
  },
  {
    title: '操作',
    key: 'action',
    render: () => <Space><Button type="link">查看</Button><Button type="link">分配</Button><Button type="link">催办</Button></Space>,
  },
];

export function LeadsPage() {
  return (
    <AdminPageShell>
      <PageHeaderBlock
        eyebrow="投递线索池"
        title="线索跟进列表"
        description="用于承接求职者投递、平台代录和运营推荐线索。当前仅展示 UI 骨架，不接入真实线索流转。"
        actions={[
          <Button key="export" icon={<ExportOutlined />}>导出线索</Button>,
          <Button key="new" type="primary" icon={<PlusOutlined />}>新增线索</Button>,
        ]}
      />
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="求职者 / 职位 / 企业" /></Form.Item>
        <Form.Item label="来源"><Select placeholder="全部来源" options={[{ value: 'all', label: '全部来源' }, { value: 'apply', label: '主动投递' }, { value: 'ops', label: '平台代录' }]} /></Form.Item>
        <Form.Item label="跟进人"><Select placeholder="全部跟进人" options={[{ value: 'all', label: '全部跟进人' }, { value: 'ops1', label: '运营一组' }, { value: 'ops2', label: '运营二组' }]} /></Form.Item>
        <Form.Item><Button icon={<FilterOutlined />}>筛选</Button></Form.Item>
        <Form.Item><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="线索池" className="admin-fill-card">
            <Table columns={leadColumns} dataSource={leadRows} pagination={false} size="middle" />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="跟进提醒"
            icon={<TeamOutlined />}
            items={[
              { key: 'f-1', title: '首访时效', detail: '新线索建议 24 小时内完成首访。', tag: <Tag color="blue">SLA</Tag> },
              { key: 'f-2', title: '企业催办', detail: '企业超过 48 小时未反馈需要催办。', tag: <Tag color="gold">催办</Tag> },
              { key: 'f-3', title: '代录说明', detail: '平台代录需要保留来源与授权说明。', tag: <Tag>留痕</Tag> },
              { key: 'f-4', title: '无障碍需求', detail: '关键岗位需确认通勤和办公适配。', tag: <Tag color="green">适配</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
