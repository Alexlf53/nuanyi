'use client';

import { Button, Space, Tag, Typography } from 'antd';

const { Text } = Typography;

export type AdminSafeMaterialPreviewMetadata = {
  fileName: string;
  mimeType?: string;
  fileSizeText?: string;
  uploadedAt?: string;
  accessStatus: 'pending_api';
};

type AdminSafeMaterialPreviewProps = {
  material: AdminSafeMaterialPreviewMetadata;
};

export const ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY =
  '等待 API-MATERIAL-ACCESS-ROUTE / API-OSS-SAFE-URL-PROVIDER 后启用安全预览。' as const;

export function AdminSafeMaterialPreview({ material }: AdminSafeMaterialPreviewProps) {
  const detailItems = [
    material.mimeType ? `类型：${material.mimeType}` : null,
    material.fileSizeText ? `大小：${material.fileSizeText}` : null,
    material.uploadedAt ? `上传时间：${material.uploadedAt}` : null,
  ].filter(Boolean);

  return (
    <Space
      direction="vertical"
      size={4}
      className="admin-safe-material-preview"
      data-safe-material-preview="metadata-only"
    >
      <Space size={8} wrap>
        <Text strong>{material.fileName}</Text>
        <Tag>材料元数据</Tag>
        <Tag color="gold">预览待接入</Tag>
      </Space>
      {detailItems.length ? (
        <Text type="secondary">{detailItems.join(' / ')}</Text>
      ) : (
        <Text type="secondary">类型、大小、上传时间待 API 返回</Text>
      )}
      <Text type="secondary">{ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY}</Text>
      <Button disabled size="small">
        安全预览待接入
      </Button>
    </Space>
  );
}
