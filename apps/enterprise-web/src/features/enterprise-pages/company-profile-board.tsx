'use client';

import {
  AuditOutlined,
  BankOutlined,
  CheckCircleOutlined,
  EditOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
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

interface MaterialRow {
  key: string;
  name: string;
  owner: string;
  status: string;
  updatedAt: string;
  note: string;
}

const companySummaries = [
  { title: '资料完整度', value: 92, suffix: '%', icon: <FileSearchOutlined /> },
  { title: '认证材料', value: 6, suffix: '项', icon: <SafetyCertificateOutlined /> },
  { title: '待复核项', value: 1, suffix: '项', icon: <AuditOutlined /> },
  { title: '在招关联', value: 8, suffix: '个职位', icon: <BankOutlined /> },
];

const materialRows: MaterialRow[] = [
  {
    key: 'license',
    name: '营业执照',
    owner: '企业管理员',
    status: '已通过',
    updatedAt: '2026-06-25 17:20',
    note: '统一社会信用代码已核验',
  },
  {
    key: 'contact',
    name: '招聘联系人',
    owner: '企业 HR',
    status: '待确认',
    updatedAt: '2026-06-26 09:12',
    note: '手机号变更需管理员确认',
  },
  {
    key: 'workplace',
    name: '办公地址',
    owner: '企业管理员',
    status: '已通过',
    updatedAt: '2026-06-24 16:30',
    note: '已关联 4 个招聘职位',
  },
  {
    key: 'accessibility',
    name: '无障碍支持说明',
    owner: '企业 HR',
    status: '待补充',
    updatedAt: '2026-06-24 11:06',
    note: '建议补充电梯、工位和通勤说明',
  },
  {
    key: 'logo',
    name: '企业 Logo 与简称',
    owner: '企业管理员',
    status: '已通过',
    updatedAt: '2026-06-23 14:48',
    note: '用于职位列表企业展示',
  },
];

const materialColumns = [
  {
    title: '材料',
    dataIndex: 'name',
    key: 'name',
    width: 180,
    render: (name: string, row: MaterialRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{name}</Typography.Text>
        <Typography.Text type="secondary">{row.note}</Typography.Text>
      </Space>
    ),
  },
  { title: '负责人', dataIndex: 'owner', key: 'owner', width: 140 },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (status: string) => <Tag color={status === '已通过' ? 'success' : 'warning'}>{status}</Tag>,
  },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
  {
    title: '操作',
    key: 'actions',
    width: 168,
    render: () => (
      <Space size={0} wrap>
        <Button type="link" icon={<FileSearchOutlined />}>
          查看
        </Button>
        <Button type="link" icon={<EditOutlined />}>
          编辑
        </Button>
      </Space>
    ),
  },
];

export function CompanyProfileBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        breadcrumb={['企业端', '企业认证']}
        title="企业认证"
        description="维护企业资料、认证材料和平台审核提醒，确保职位发布前的企业信息可核验。"
        primaryAction={{ label: '提交复核', icon: <AuditOutlined /> }}
        secondaryAction={{ label: '编辑资料', icon: <EditOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {companySummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={17}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card>
              <Form layout="vertical">
                <Row gutter={[16, 0]}>
                  <Col xs={24} lg={8}>
                    <Form.Item label="材料关键词">
                      <Input placeholder="搜索材料名称或负责人" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="材料状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'approved', label: '已通过' },
                          { value: 'pending', label: '待确认' },
                          { value: 'supplement', label: '待补充' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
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
                  <Col xs={24} lg={4}>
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

            <Card title="认证材料">
              <Table
                rowKey="key"
                columns={materialColumns}
                dataSource={materialRows}
                pagination={false}
                scroll={{ x: 900 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={7}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="企业资料摘要">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="企业名称">暖益科技有限公司</Descriptions.Item>
                <Descriptions.Item label="认证状态">
                  <Badge status="success" text="审核通过" />
                </Descriptions.Item>
                <Descriptions.Item label="所在城市">杭州</Descriptions.Item>
                <Descriptions.Item label="联系人">企业管理员</Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="最近审核提醒">
              <Timeline
                items={[
                  {
                    color: 'green',
                    icon: <CheckCircleOutlined />,
                    content: '营业执照和企业简称已通过平台复核。',
                  },
                  {
                    color: 'orange',
                    icon: <AuditOutlined />,
                    content: '无障碍支持说明建议补充工位与通勤细节。',
                  },
                  {
                    color: 'blue',
                    icon: <FileSearchOutlined />,
                    content: '招聘联系人手机号变更等待管理员确认。',
                  },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
