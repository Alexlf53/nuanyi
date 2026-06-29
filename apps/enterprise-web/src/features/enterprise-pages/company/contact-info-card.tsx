import { Card, Col, Form, Input, Row } from 'antd';

import { landlinePhonePattern } from './company-onboarding-constants';
import type { CompanyOnboardingFormValues } from './company-onboarding-model';
import { ReadOnlyInfoGrid } from './readonly-profile-cards';

export function ContactInfoCard({ values, readOnly }: { values: CompanyOnboardingFormValues; readOnly: boolean }) {
  if (readOnly) {
    return (
      <Card title="联系信息">
        <ReadOnlyInfoGrid
          items={[
            { label: '招聘联系人', value: values.recruitmentContact },
            { label: '招聘联系人手机号', value: values.recruitmentContactPhone },
            { label: '联系座机号', value: values.landlinePhone },
            { label: '微信号', value: values.wechatId },
            { label: '联系邮箱', value: values.contactEmail },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="联系信息">
      <Row gutter={[16, 0]}>
        <Col xs={24} lg={12}>
          <Form.Item label="招聘联系人" name="recruitmentContact" rules={[{ required: true, message: '请输入招聘联系人' }]}>
            <Input placeholder="请输入招聘联系人" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="招聘联系人手机号"
            name="recruitmentContactPhone"
            rules={[
              { required: true, message: '请输入招聘联系人手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入 11 位有效手机号' },
            ]}
          >
            <Input placeholder="请输入招聘联系人手机号" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="微信号" name="wechatId" rules={[{ required: true, message: '请输入微信号' }]}>
            <Input placeholder="请输入微信号" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="联系座机号"
            name="landlinePhone"
            rules={[
              {
                pattern: landlinePhonePattern,
                message: '请输入区号 + 8 位数字的座机号',
              },
            ]}
          >
            <Input placeholder="例如 057112345678，可不填" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="联系邮箱"
            name="contactEmail"
            rules={[
              { required: true, message: '请输入联系邮箱' },
              { type: 'email', message: '请输入有效邮箱' },
            ]}
          >
            <Input placeholder="请输入联系邮箱" />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}
