import {
  DeleteOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Cascader, Col, Flex, Form, Input, Row, Select, Space, Tag, Typography } from 'antd';
import { useRef } from 'react';

import {
  accessibilityOptions,
  companyIndustryOptions,
  companyNatureOptions,
  creditCodePattern,
  formatRegionPath,
  regionCascaderOptions,
} from './company-onboarding-constants';
import type {
  CompanyOnboardingFormValues,
} from './company-onboarding-model';
import { ReadOnlyInfoGrid, ReadOnlyUploadFile } from './readonly-profile-cards';
import { CompanyLogoAvatar } from '../../enterprise-shell/company-logo-avatar';

export function CompanyInfoCard({
  values,
  readOnly,
  logoUploaded,
  onLogoUpload,
  onLogoRemove,
}: {
  values: CompanyOnboardingFormValues;
  readOnly: boolean;
  logoUploaded: boolean;
  onLogoUpload: (file?: File) => void;
  onLogoRemove: () => void;
}) {
  if (readOnly) {
    return (
      <Card title="基本信息">
        <ReadOnlyInfoGrid
          items={[
            {
              label: '企业 Logo',
              value: (
                <Space className="enterprise-company-logo-readonly" size={12} align="center">
                  <CompanyLogoAvatar
                    companyName={values.companyName}
                    shortName={values.shortName}
                    src={values.logoFileRef?.fileUrl}
                    size={48}
                  />
                  <ReadOnlyUploadFile
                    uploaded={values.logoUploaded}
                    fileName={values.logoFileName ?? '企业logo-暖益科技.png'}
                    fileTypeText="企业 Logo"
                  />
                </Space>
              ),
              span: 24,
            },
            { label: '企业全称', value: values.companyName },
            { label: '企业简称', value: values.shortName },
            { label: '法人姓名', value: values.legalPersonName },
            { label: '统一社会信用代码', value: values.creditCode, labelWide: true },
            { label: '行业', value: values.industry },
            { label: '企业性质', value: values.companyType },
            { label: '注册地址', value: formatRegionPath(values.registeredRegion) },
            { label: '详细地址', value: values.address },
            {
              label: '无障碍支持标签',
              value: (
                <Space wrap>
                  {(values.accessibilityTags ?? []).map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </Space>
              ),
            },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="基本信息">
      <Row gutter={[16, 0]}>
        <Col xs={24}>
          <Form.Item label="企业 Logo">
            <LogoUploadControl
              uploaded={logoUploaded}
              fileName={logoUploaded ? values.logoFileName ?? '企业logo-暖益科技.png' : undefined}
              companyName={values.companyName}
              shortName={values.shortName}
              logoUrl={values.logoFileRef?.fileUrl}
              onUpload={onLogoUpload}
              onRemove={onLogoRemove}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="企业全称"
            name="companyName"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别企业全称' }]}
          >
            <Input disabled={!values.licenseUploaded} placeholder="上传营业执照后自动填入，可人工修改" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="统一社会信用代码"
            name="creditCode"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[
              { required: true, message: '请先上传营业执照识别统一社会信用代码' },
              { pattern: creditCodePattern, message: '统一社会信用代码需为18位英文或数字' },
            ]}
          >
            <Input
              disabled={!values.licenseUploaded}
              maxLength={18}
              placeholder="上传营业执照后自动填入，可人工修改"
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="企业简称" name="shortName" rules={[{ required: true, message: '请输入企业简称' }]}>
            <Input placeholder="请输入企业简称" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="法人姓名" name="legalPersonName" rules={[{ required: true, message: '请输入法人姓名' }]}>
            <Input placeholder="请输入法人姓名" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="行业" name="industry" rules={[{ required: true, message: '请选择行业' }]}>
            <Select
              placeholder="请选择行业"
              options={[...companyIndustryOptions]}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="企业性质" name="companyType" rules={[{ required: true, message: '请选择企业性质' }]}>
            <Select
              placeholder="请选择企业性质"
              options={[...companyNatureOptions]}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="注册地址"
            name="registeredRegion"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别注册地址' }]}
          >
            <Cascader
              disabled={!values.licenseUploaded}
              options={[...regionCascaderOptions]}
              placeholder="请选择省 / 市 / 区"
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="详细地址"
            name="address"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别详细地址' }]}
          >
            <Input disabled={!values.licenseUploaded} maxLength={30} placeholder="上传营业执照后自动填入，可人工修改" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="无障碍支持标签"
            name="accessibilityTags"
            rules={[{ required: true, message: '请选择至少一个无障碍支持标签' }]}
          >
            <Select mode="multiple" placeholder="请选择平台配置的无障碍支持标签" options={[...accessibilityOptions]} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}

function LogoUploadControl({
  uploaded,
  fileName,
  companyName,
  shortName,
  logoUrl,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  fileName?: string;
  companyName?: string;
  shortName?: string;
  logoUrl?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Flex className="enterprise-logo-upload-control" align="center" gap={12} wrap>
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        hidden
        onChange={(event) => {
          onUpload(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <CompanyLogoAvatar companyName={companyName} shortName={shortName} src={logoUrl} size={48} />
      <Space className="enterprise-logo-upload-action" size={8} wrap>
        {uploaded ? (
          <Space className="enterprise-logo-upload-file" size={8}>
            <InboxOutlined style={{ color: '#1677ff' }} />
            <Typography.Text strong>{fileName}</Typography.Text>
            <Button size="small" danger icon={<DeleteOutlined />} onClick={onRemove}>
              删除
            </Button>
          </Space>
        ) : (
          <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传图片
          </Button>
        )}
      </Space>
      <Typography.Text type="secondary" className="enterprise-logo-upload-hint">
        支持 JPG、PNG，单个文件不超过 2MB；当前仅登记文件信息，真实二进制上传仍走开发态文件链路。
      </Typography.Text>
    </Flex>
  );
}
