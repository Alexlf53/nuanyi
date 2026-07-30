'use client';

import { Image, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { requestAdminResponse } from '../shared/admin-api-client';
import { buildAdminMaterialAccessHref } from '../shared/admin-safe-material-preview';

const { Text } = Typography;

type DisabilityCertificationMaterialImagePreviewProps = {
  alt: string;
  materialId?: string;
};

export function DisabilityCertificationMaterialImagePreview({
  alt,
  materialId,
}: DisabilityCertificationMaterialImagePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (!materialId) {
      setPreviewUrl(undefined);
      setPreviewFailed(false);
      return;
    }

    let disposed = false;
    let objectUrl: string | undefined;
    setPreviewUrl(undefined);
    setPreviewFailed(false);

    void requestAdminResponse(buildAdminMaterialAccessHref(materialId), { requireAdminBearer: true })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('material preview request failed');
        }

        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (!disposed) {
          setPreviewUrl(objectUrl);
        }
      })
      .catch(() => {
        if (!disposed) {
          setPreviewFailed(true);
        }
      });

    return () => {
      disposed = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [materialId]);

  if (!materialId) {
    return <Text type="secondary">未上传</Text>;
  }

  if (!previewUrl) {
    return <Text type="secondary">{previewFailed ? '材料加载失败' : '正在加载'}</Text>;
  }

  return <Image alt={alt} preview src={previewUrl} width={96} />;
}
