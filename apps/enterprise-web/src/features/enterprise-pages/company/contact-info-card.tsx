import { Card, Col, Form, Input, Row } from 'antd';

import type { CompanyOnboardingFormValues } from './company-onboarding-model';
import { ReadOnlyInfoGrid } from './readonly-profile-cards';

export function ContactInfoCard({ values, readOnly }: { values: CompanyOnboardingFormValues; readOnly: boolean }) {
  if (readOnly) {
    return (
        <Card title="管理员信息">
        <ReadOnlyInfoGrid
          items={[
            { label: '管理员姓名', value: values.recruitmentContact },
            { label: '管理员手机号', value: values.recruitmentContactPhone },
            { label: '微信号', value: values.wechatId },
            { label: '联系邮箱', value: values.contactEmail },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="管理员信息">
      <Row gutter={[16, 0]}>
        <Col xs={24} lg={12}>
          <Form.Item label="管理员姓名" name="recruitmentContact" rules={[{ required: true, message: '请输入管理员姓名' }]}>
            <Input placeholder="请输入招聘联系人" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="管理员手机号"
            name="recruitmentContactPhone"
            rules={[
              { required: true, message: '请输入管理员手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入 11 位有效手机号' },
            ]}
          >
            <Input placeholder="请输入招聘联系人手机号" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="微信号" name="wechatId" rules={[{ max: 20, message: '微信号不能超过20个字符' }]}>
            <Input maxLength={20} placeholder="请输入微信号（选填）" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="联系邮箱"
            name="contactEmail"
            rules={[
              { required: true, message: '请输入联系邮箱' },
              { type: 'email', message: '请输入有效邮箱格式' },
              { max: 100, message: '联系邮箱不能超过100个字符' },
            ]}
          >
            <Input maxLength={100} placeholder="请输入联系邮箱" />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}
