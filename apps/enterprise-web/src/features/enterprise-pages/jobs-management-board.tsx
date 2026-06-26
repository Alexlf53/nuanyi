'use client';

import {
  AuditOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  DownCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FileSearchOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Breadcrumb,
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

interface JobRow {
  key: string;
  title: string;
  city: string;
  salary: string;
  applications: number;
  publishStatus: string;
  auditStatus: string;
  updatedAt: string;
  nextAction: string;
}

const jobSummaries = [
  {
    title: '在招职位',
    value: 8,
    suffix: '个',
    icon: <FileSearchOutlined />,
  },
  {
    title: '待审核',
    value: 3,
    suffix: '个',
    icon: <AuditOutlined />,
  },
  {
    title: '草稿',
    value: 5,
    suffix: '个',
    icon: <EditOutlined />,
  },
  {
    title: '已下架',
    value: 2,
    suffix: '个',
    icon: <DownCircleOutlined />,
  },
] as const;

const jobRows: JobRow[] = [
  {
    key: 'job-1',
    title: '客服专员',
    city: '杭州',
    salary: '5-7K',
    applications: 24,
    publishStatus: '上架中',
    auditStatus: '审核通过',
    updatedAt: '2026-06-26 10:18',
    nextAction: '下架',
  },
  {
    key: 'job-2',
    title: '仓储文员',
    city: '苏州',
    salary: '4-6K',
    applications: 11,
    publishStatus: '待上架',
    auditStatus: '待补充材料',
    updatedAt: '2026-06-26 09:42',
    nextAction: '提交审核',
  },
  {
    key: 'job-3',
    title: '数据录入',
    city: '上海',
    salary: '6-8K',
    applications: 18,
    publishStatus: '审核中',
    auditStatus: '平台审核中',
    updatedAt: '2026-06-25 18:20',
    nextAction: '查看进度',
  },
  {
    key: 'job-4',
    title: '行政助理',
    city: '南京',
    salary: '5-8K',
    applications: 7,
    publishStatus: '草稿',
    auditStatus: '未提交',
    updatedAt: '2026-06-25 15:08',
    nextAction: '提交审核',
  },
  {
    key: 'job-5',
    title: '门店接待',
    city: '宁波',
    salary: '4-5K',
    applications: 15,
    publishStatus: '已下架',
    auditStatus: '审核通过',
    updatedAt: '2026-06-24 16:36',
    nextAction: '重新上架',
  },
];

const publishGuidelines = [
  '职位名称、薪资和工作城市需与线下招聘材料一致。',
  '涉及无障碍办公支持时，请在职位说明中写明可提供的具体条件。',
  '重新提交审核前，先处理平台返回的材料补充提醒。',
];

const statusColorMap: Record<string, string> = {
  上架中: 'success',
  待上架: 'processing',
  审核中: 'blue',
  草稿: 'default',
  已下架: 'default',
  审核通过: 'success',
  待补充材料: 'warning',
  平台审核中: 'processing',
  未提交: 'default',
};

const jobColumns = [
  {
    title: '职位名称',
    dataIndex: 'title',
    key: 'title',
    width: 220,
    render: (title: string, row: JobRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{title}</Typography.Text>
        <Typography.Text type="secondary">最近更新：{row.updatedAt}</Typography.Text>
      </Space>
    ),
  },
  {
    title: '工作城市',
    dataIndex: 'city',
    key: 'city',
    width: 96,
  },
  {
    title: '薪资',
    dataIndex: 'salary',
    key: 'salary',
    width: 96,
  },
  {
    title: '投递数',
    dataIndex: 'applications',
    key: 'applications',
    width: 96,
    sorter: (a: JobRow, b: JobRow) => a.applications - b.applications,
  },
  {
    title: '审核 / 上架状态',
    key: 'status',
    width: 200,
    render: (_: unknown, row: JobRow) => (
      <Space>
        <Tag color={statusColorMap[row.auditStatus]}>{row.auditStatus}</Tag>
        <Tag color={statusColorMap[row.publishStatus]}>{row.publishStatus}</Tag>
      </Space>
    ),
  },
  {
    title: '更新时间',
    dataIndex: 'updatedAt',
    key: 'updatedAt',
    width: 156,
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render: (_: unknown, row: JobRow) => (
      <Space size={0} wrap>
        <Button type="link" icon={<EditOutlined />}>
          编辑
        </Button>
        <Button type="link" icon={<EyeOutlined />}>
          查看投递
        </Button>
        <Button type="link">{row.nextAction}</Button>
      </Space>
    ),
  },
];

export function JobsManagementBoard() {
  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card>
        <Flex justify="space-between" align="flex-start" gap={24} wrap>
          <Space orientation="vertical" size={8}>
            <Breadcrumb items={[{ title: '企业端' }, { title: '职位管理' }]} />
            <Typography.Title level={2} style={{ margin: 0 }}>
              职位管理
            </Typography.Title>
            <Typography.Paragraph type="secondary" style={{ maxWidth: 760, margin: 0 }}>
              维护企业招聘职位、跟进平台审核结果，并快速查看每个职位的投递情况。
            </Typography.Paragraph>
          </Space>
          <Space>
            <Button icon={<CloudUploadOutlined />}>导入职位</Button>
            <Button type="primary" icon={<PlusOutlined />}>
              发布职位
            </Button>
          </Space>
        </Flex>
      </Card>

      <Row gutter={[16, 16]}>
        {jobSummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} align="stretch">
        <Col xs={24} xl={18}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card>
              <Form layout="vertical">
                <Row gutter={[16, 0]}>
                  <Col xs={24} lg={8}>
                    <Form.Item label="职位关键词">
                      <Input placeholder="搜索职位名称、城市或负责人" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="职位状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'online', label: '上架中' },
                          { value: 'pending_publish', label: '待上架' },
                          { value: 'draft', label: '草稿' },
                          { value: 'offline', label: '已下架' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="审核状态">
                      <Select
                        placeholder="全部审核状态"
                        allowClear
                        options={[
                          { value: 'approved', label: '审核通过' },
                          { value: 'reviewing', label: '平台审核中' },
                          { value: 'supplement_required', label: '待补充材料' },
                          { value: 'not_submitted', label: '未提交' },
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

            <Card
              title="职位列表"
              extra={<Typography.Text type="secondary">展示型 mock 数据，真实状态以后端返回为准</Typography.Text>}
            >
              <Table
                rowKey="key"
                columns={jobColumns}
                dataSource={jobRows}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 1044 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="审核提醒">
              <Timeline
                items={[
                  {
                    color: 'orange',
                    icon: <AuditOutlined />,
                    content: '仓储文员需要补充工作地址和岗位适配说明。',
                  },
                  {
                    color: 'blue',
                    icon: <FileSearchOutlined />,
                    content: '数据录入正在平台审核中，预计 1 个工作日内返回结果。',
                  },
                  {
                    color: 'green',
                    icon: <CheckCircleOutlined />,
                    content: '客服专员已通过审核，可继续处理投递简历。',
                  },
                ]}
              />
            </Card>

            <Card title="发布规范">
              <Space orientation="vertical" size={0} style={{ width: '100%' }}>
                {publishGuidelines.map((item, index) => (
                  <Flex
                    key={item}
                    align="flex-start"
                    gap={12}
                    style={{
                      padding: index === 0 ? '0 0 12px' : '12px 0',
                      borderBottom:
                        index === publishGuidelines.length - 1 ? 'none' : '1px solid #f0f0f0',
                    }}
                  >
                    <Typography.Text type="secondary">{index + 1}</Typography.Text>
                    <Typography.Text>{item}</Typography.Text>
                  </Flex>
                ))}
              </Space>
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
