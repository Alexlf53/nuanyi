'use client';

import { Button, Space, Tag, Typography } from 'antd';
import { useState } from 'react';
import { requestAdminResponse } from './admin-api-client';
import { formatAdminDateTime } from './admin-date-time';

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
  const normalizedMaterialId = material.materialId?.trim();
  const materialHref = normalizedMaterialId ? buildAdminMaterialAccessHref(normalizedMaterialId) : undefined;
  const [accessState, setAccessState] = useState<'idle' | 'loading' | 'unavailable'>('idle');
  const detailItems = [
    material.mimeType ? `类型：${material.mimeType}` : null,
    material.fileSizeText ? `大小：${material.fileSizeText}` : null,
    material.uploadedAt ? `上传时间：${formatAdminDateTime(material.uploadedAt)}` : null,
  ].filter(Boolean);

  async function openMaterial() {
    if (!materialHref) return;
    setAccessState('loading');
    try {
      const response = await requestAdminResponse(materialHref, { requireAdminBearer: true });
      if (!response.ok) throw new Error('material access failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      setAccessState('idle');
    } catch {
      setAccessState('unavailable');
    }
  }

  const canOpen = Boolean(materialHref) && accessState !== 'unavailable';

  return (
    <Space
      direction="vertical"
      size={4}
      className="admin-safe-material-preview"
      data-safe-material-preview="metadata-only"
    >
      <Space size={8} wrap>
        <Text strong>{material.fileName}</Text>
        <Tag>{canOpen ? '可查看' : '暂不可查看'}</Tag>
      </Space>
      {detailItems.length ? (
        <Text type="secondary">{detailItems.join(' / ')}</Text>
      ) : (
        <Text type="secondary">类型、大小、上传时间暂无</Text>
      )}
      <Text type="secondary">
        {canOpen ? '可通过受控入口查看材料。' : ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY}
      </Text>
      <Button
        disabled={!canOpen || accessState === 'loading'}
        onClick={openMaterial}
        size="small"
      >
        {accessState === 'loading' ? '正在打开' : canOpen ? '查看材料' : '暂不可查看'}
      </Button>
    </Space>
  );
}
