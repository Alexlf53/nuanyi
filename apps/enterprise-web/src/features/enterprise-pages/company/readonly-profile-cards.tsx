import type { ReactNode } from 'react';

import { EyeOutlined, InboxOutlined } from '@ant-design/icons';
import { Button, Col, Flex, Row, Space, Typography } from 'antd';

export function ReadOnlyInfoGrid({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; span?: 12 | 24; labelWide?: boolean }>;
}) {
  return (
    <Row className="enterprise-readonly-grid" gutter={[0, 0]}>
      {items.map((item) => (
        <Col key={item.label} xs={24} lg={item.span ?? 12}>
          <div className={item.labelWide ? 'enterprise-readonly-item enterprise-readonly-item-wide-label' : 'enterprise-readonly-item'}>
            <div className="enterprise-readonly-label">{item.label}</div>
            <div className="enterprise-readonly-value">{item.value}</div>
          </div>
        </Col>
      ))}
    </Row>
  );
}

export function ReadOnlyUploadFile({
  uploaded,
  fileName,
  fileTypeText,
}: {
  uploaded: boolean;
  fileName: string;
  fileTypeText: string;
}) {
  if (!uploaded) {
    return null;
  }

  return (
    <Flex className="enterprise-readonly-upload-file" justify="space-between" align="center" gap={16} wrap>
      <Space>
        <InboxOutlined style={{ color: '#1677ff' }} />
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>{fileName}</Typography.Text>
          <Typography.Text type="secondary">{fileTypeText}</Typography.Text>
        </Space>
      </Space>
      <Button size="small" icon={<EyeOutlined />}>
        预览
      </Button>
    </Flex>
  );
}

