'use client';

import { Button, Space, Tag, Typography } from 'antd';

const { Text } = Typography;

export type AdminSafeMaterialPreviewMetadata = {
  materialId?: string;
  fileName: string;
  mimeType?: string;
  fileSizeText?: string;
  uploadedAt?: string;
  accessStatus: 'available' | 'pending_api';
};

type AdminSafeMaterialPreviewProps = {
  material: AdminSafeMaterialPreviewMetadata;
};

export const ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY =
  '暂不支持查看该材料。' as const;

export function buildAdminMaterialAccessHref(materialId: string) {
  return `/api/admin/materials/${encodeURIComponent(materialId)}/open`;
}

export function AdminSafeMaterialPreview({ material }: AdminSafeMaterialPreviewProps) {
  const materialHref = material.materialId ? buildAdminMaterialAccessHref(material.materialId) : undefined;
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
        <Tag>{materialHref ? '可查看' : '暂不可查看'}</Tag>
      </Space>
      {detailItems.length ? (
        <Text type="secondary">{detailItems.join(' / ')}</Text>
      ) : (
        <Text type="secondary">类型、大小、上传时间暂无</Text>
      )}
      <Text type="secondary">
        {materialHref ? '可通过受控入口查看材料。' : ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY}
      </Text>
      <Button
        disabled={!materialHref}
        href={materialHref}
        rel="noreferrer"
        size="small"
        target="_blank"
      >
        {materialHref ? '查看材料' : '暂不可查看'}
      </Button>
    </Space>
  );
}
