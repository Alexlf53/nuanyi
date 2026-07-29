import { useRef, useState } from 'react';

import Image from 'next/image';

import {
  CheckCircleOutlined,
  DeleteOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Flex, Modal, Space, Typography } from 'antd';

export function LicenseInfoCard({
  licenseUploaded,
  licenseName,
  onUpload,
  onRemove,
}: {
  licenseUploaded: boolean;
  licenseName?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <Card title="证照信息" className="enterprise-license-form-card">
      <LicenseUploadField
        uploaded={licenseUploaded}
        fileName={licenseUploaded ? licenseName : undefined}
        onUpload={onUpload}
        onRemove={onRemove}
      />
    </Card>
  );
}

function LicenseUploadField({
  uploaded,
  fileName,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  fileName?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="enterprise-license-upload-field">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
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
        {!uploaded ? (
          <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传执照
          </Button>
        ) : null}
      </Flex>
      <div className="enterprise-license-upload-control">
        {uploaded ? (
          <Flex justify="space-between" align="center" gap={12} wrap>
            <Space>
              <InboxOutlined style={{ fontSize: 22, color: '#1677ff' }} />
              <Space orientation="vertical" size={0}>
                {fileName ? <Typography.Text strong>{fileName}</Typography.Text> : null}
                <Typography.Text type="secondary">营业执照</Typography.Text>
              </Space>
            </Space>
            <Space wrap>
              <Button danger icon={<DeleteOutlined />} onClick={onRemove}>
                删除
              </Button>
            </Space>
          </Flex>
        ) : null}
      </div>
    </div>
  );
}

export function LicenseUploadGuide() {
  const [previewOpen, setPreviewOpen] = useState(false);
  const guideItems = ['营业执照四角完整', '主体名称清晰可读', '统一社会信用代码无遮挡', '注册地址与印章区域清楚'];
  const fileLimitItems = ['支持 JPG、PNG 格式', '单个文件不超过 4MB', '建议使用清晰完整的营业执照原件或扫描件'];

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
              {fileLimitItems.map((item) => (
                <Flex key={item} align="center" gap={8}>
                  <CheckCircleOutlined className="enterprise-upload-guide-icon" />
                  <Typography.Text>{item}</Typography.Text>
                </Flex>
              ))}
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
