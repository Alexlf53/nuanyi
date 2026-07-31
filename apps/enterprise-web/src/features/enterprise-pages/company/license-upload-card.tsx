import { useRef, useState } from 'react';

import Image from 'next/image';

import {
  CheckCircleOutlined,
  DeleteOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Flex, Image as AntImage, Modal, Space, Typography } from 'antd';

import { useCompanyMaterialPreview } from './use-company-material-preview';
import {
  companyCertificationImageAccept,
  companyCertificationImageFormatHint,
  companyCertificationImageSizeHint,
} from './company-file-client';

export function LicenseInfoCard({
  licenseUploaded,
  licenseUrl,
  onUpload,
  onRemove,
}: {
  licenseUploaded: boolean;
  licenseUrl?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <Card title="证照信息" className="enterprise-license-form-card">
      <LicenseUploadField
        uploaded={licenseUploaded}
        fileUrl={licenseUrl}
        onUpload={onUpload}
        onRemove={onRemove}
      />
    </Card>
  );
}

function LicenseUploadField({
  uploaded,
  fileUrl,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  fileUrl?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrl = useCompanyMaterialPreview(fileUrl);

  return (
    <div className="enterprise-license-upload-field">
      <input
        ref={fileInputRef}
        type="file"
        accept={companyCertificationImageAccept}
        hidden
        style={{ display: 'none' }}
        onChange={(event) => {
          onUpload(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <Flex className="enterprise-license-upload-header" justify="space-between" align="center" gap={16}>
        <Typography.Text className="enterprise-license-upload-label">
          <span aria-hidden="true" style={{ color: '#ff4d4f', marginInlineEnd: 4 }}>*</span>
          营业执照
        </Typography.Text>
        {uploaded ? (
          <Button danger icon={<DeleteOutlined />} onClick={onRemove}>删除</Button>
        ) : (
          <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传执照
          </Button>
        )}
      </Flex>
      {uploaded && previewUrl ? (
        <AntImage
          className="enterprise-material-thumbnail"
          preview
          src={previewUrl}
          alt="公司材料图片"
          style={{ width: 56, height: 40, objectFit: 'cover' }}
        />
      ) : null}
    </div>
  );
}

export function LicenseUploadGuide() {
  const [previewOpen, setPreviewOpen] = useState(false);
  const guideItems = ['营业执照四角完整', '主体名称清晰可读', '统一社会信用代码无遮挡', '注册地址与印章区域清楚'];
  return (
    <>
      <Card className="enterprise-upload-guide-card" title="上传规范">
        <Space orientation="vertical" size={14} style={{ width: '100%' }}>
          <div>
            <Typography.Text strong>营业执照图片要求</Typography.Text>
            <div className="enterprise-upload-guide-list">
              {guideItems.map((item) => (
                <Flex key={item} align="center" gap={8}>
                  <CheckCircleOutlined className="enterprise-upload-guide-icon" />
                  <Typography.Text>{item}</Typography.Text>
                </Flex>
              ))}
            </div>
          </div>
          <div>
            <Typography.Text strong>文件格式与大小</Typography.Text>
            <div className="enterprise-upload-guide-list">
              <Flex align="start" gap={8}>
                <CheckCircleOutlined className="enterprise-upload-guide-icon" />
                <Space orientation="vertical" size={0}>
                  <Typography.Text>{companyCertificationImageFormatHint}</Typography.Text>
                  <Typography.Text>{companyCertificationImageSizeHint}</Typography.Text>
                </Space>
              </Flex>
              <Flex align="center" gap={8}>
                <CheckCircleOutlined className="enterprise-upload-guide-icon" />
                <Typography.Text>建议使用清晰完整的营业执照原件或扫描件</Typography.Text>
              </Flex>
            </div>
          </div>
          <button
            className="enterprise-upload-guide-sample"
            type="button"
            aria-label="预览营业执照上传示例"
            onClick={() => setPreviewOpen(true)}
          >
            <Image
              src="/company-onboarding/business-license-example.png"
              alt="营业执照上传示例"
              width={1460}
              height={957}
              loading="eager"
              sizes="(max-width: 1199px) 280px, 280px"
            />
          </button>
          <Typography.Text type="secondary">保持正向拍摄，避免反光、模糊、裁切和遮挡。</Typography.Text>
        </Space>
      </Card>
      <Modal
        open={previewOpen}
        footer={null}
        title="营业执照上传示例"
        width={960}
        centered
        onCancel={() => setPreviewOpen(false)}
      >
        <Image
          src="/company-onboarding/business-license-example.png"
          alt="营业执照上传示例大图"
          width={1460}
          height={957}
          sizes="90vw"
          className="enterprise-upload-guide-preview"
        />
      </Modal>
    </>
  );
}
