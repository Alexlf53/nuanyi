import type { ReactNode } from 'react';

import { EyeOutlined, InboxOutlined } from '@ant-design/icons';
import { Button, Flex, Space, Typography } from 'antd';

export function ReadOnlyInfoGrid({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; span?: 12 | 24; labelWide?: boolean }>;
}) {
  return (
    <div className="enterprise-readonly-grid">
      {items.map((item) => (
        <div
          key={item.label}
          className={[
            'enterprise-readonly-item',
            item.span === 24 ? 'enterprise-readonly-item-wide' : '',
            item.labelWide ? 'enterprise-readonly-item-wide-label' : '',
          ].filter(Boolean).join(' ')}
        >
          <div className="enterprise-readonly-label">{item.label}</div>
          <div className="enterprise-readonly-value">{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export function ReadOnlyUploadFile({
  uploaded,
  fileName,
  fileTypeText,
}: {
  uploaded: boolean;
  fileName?: string;
  fileTypeText: string;
}) {
  if (!uploaded) {
    return <Typography.Text type="secondary">未上传{fileTypeText}</Typography.Text>;
  }

  return (
    <Flex className="enterprise-readonly-upload-file" justify="space-between" align="center" gap={16} wrap>
      <Space>
        <InboxOutlined style={{ color: '#1677ff' }} />
        <Space orientation="vertical" size={0}>
          {fileName ? <Typography.Text strong>{fileName}</Typography.Text> : null}
          <Typography.Text type="secondary">{fileTypeText}</Typography.Text>
        </Space>
      </Space>
      <Button size="small" icon={<EyeOutlined />}>
        预览
      </Button>
    </Flex>
  );
}
