'use client';

import { useEffect, useState } from 'react';

import { requestEnterpriseApiFile } from '../../enterprise-session/enterprise-api-transport';

export function useCompanyMaterialPreview(fileUrl: string | undefined): string | undefined {
  const [previewUrl, setPreviewUrl] = useState(fileUrl);

  useEffect(() => {
    if (!fileUrl?.startsWith('/api/v1/materials/')) {
      setPreviewUrl(fileUrl);
      return;
    }

    let active = true;
    let objectUrl: string | undefined;
    void requestEnterpriseApiFile(fileUrl, {
      method: 'GET',
      cache: 'no-store',
      fallbackMessage: '公司材料暂不可用，请稍后重试。',
    }).then((file) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }).catch(() => {
      if (active) setPreviewUrl(undefined);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileUrl]);

  return previewUrl;
}
