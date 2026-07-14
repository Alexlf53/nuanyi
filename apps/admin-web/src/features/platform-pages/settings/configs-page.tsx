'use client';

import { ExportOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Form, Input, Row, Select, Space, Tag } from 'antd';
import { AdminPageShell } from '../shared/admin-page-shell';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

export function ConfigsPage() {
  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button disabled icon={<ExportOutlined />}>导出当前结果</Button>
        <Button disabled type="primary" icon={<SettingOutlined />}>新增配置项</Button>
      </Space>
      <FilterCard>
        <Form.Item label="关键词"><Input disabled prefix={<SearchOutlined />} placeholder="配置 API 接入后可查询" /></Form.Item>
        <Form.Item label="模块"><Select disabled placeholder="配置 API 接入后可筛选" /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button disabled type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="配置列表" className="admin-fill-card">
            <Alert
              type="info"
              showIcon
              message="系统配置 API 尚未接入"
              description="当前没有可读写的正式配置契约；为避免把静态样例当成运行时真源，配置列表和配置操作暂不可用。"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="配置检查清单"
            icon={<SettingOutlined />}
            items={[
              { key: 'cfg-a', title: '影响范围', detail: '影响审核、风控、导出的配置优先先看当前值说明。', tag: <Tag color="red">高危</Tag> },
              { key: 'cfg-b', title: '说明口径', detail: '当前值应优先解释是否启用，而不是堆实现细节。', tag: <Tag color="blue">文案</Tag> },
              { key: 'cfg-c', title: '默认边界', detail: '默认配置应跟随后端基础模块沉淀。', tag: <Tag color="gold">底座</Tag> },
              { key: 'cfg-d', title: '变更留痕', detail: '配置修改需要保留前后值。', tag: <Tag>日志</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
