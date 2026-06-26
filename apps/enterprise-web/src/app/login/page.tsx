'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Col, Form, Input, Row, Space, Typography } from 'antd';

import {
  getMockRoleFromPhone,
  loginEnterpriseAccount,
} from '../../features/enterprise-session/enterprise-session';

interface LoginFormValues {
  phone: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  async function handleSubmit(values: LoginFormValues) {
    setError('');
    try {
      await loginEnterpriseAccount(values);
      document.cookie = `nuanyi_enterprise_mock_role=${getMockRoleFromPhone(values.phone)}; path=/; SameSite=Lax`;
      router.push('/dashboard');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '登录失败，请稍后重试');
    }
  }

  return (
    <main className="enterprise-login">
      <Row className="enterprise-login-panel" align="middle" gutter={[32, 32]}>
        <Col xs={24} lg={14}>
          <Space orientation="vertical" size={18}>
            <Typography.Text type="success" strong>
              暖益企业端
            </Typography.Text>
            <Typography.Title level={1} style={{ margin: 0 }}>
              企业招聘工作台
            </Typography.Title>
            <Typography.Paragraph style={{ maxWidth: 680, fontSize: 16, lineHeight: 1.8 }}>
              处理职位发布、简历反馈、面试邀约和企业账号权限。完成入驻流程后，可进入完整后台推进招聘流程。
            </Typography.Paragraph>
            <Row gutter={[12, 12]} style={{ maxWidth: 680 }}>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Typography.Text strong>企业管理员</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ margin: '6px 0 0' }}>
                    默认手机号 13800000000，可查看账号与角色入口。
                  </Typography.Paragraph>
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Typography.Text strong>企业 HR</Typography.Text>
                  <Typography.Paragraph type="secondary" style={{ margin: '6px 0 0' }}>
                    手机号 13900000000，不显示权限配置入口。
                  </Typography.Paragraph>
                </Card>
              </Col>
            </Row>
          </Space>
        </Col>

        <Col xs={24} lg={10}>
          <Card>
            <Typography.Title level={3} style={{ marginTop: 0 }}>
              登录
            </Typography.Title>
            <Typography.Paragraph type="secondary">请输入企业端账号信息。</Typography.Paragraph>

            <Form<LoginFormValues>
              layout="vertical"
              initialValues={{ phone: '13800000000', password: 'nuanyi-demo' }}
              onFinish={handleSubmit}
              onFinishFailed={() => undefined}
            >
              {error ? (
                <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />
              ) : null}

              <Form.Item
                label="手机号"
                name="phone"
                rules={[{ required: true, message: '请输入手机号' }]}
              >
                <Input inputMode="tel" autoComplete="username" placeholder="请输入手机号" />
              </Form.Item>

              <Form.Item
                label="密码"
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password autoComplete="current-password" placeholder="请输入密码" />
              </Form.Item>

              <Form.Item shouldUpdate>
                {({ getFieldsError }) => {
                  const hasErrors = getFieldsError().some(({ errors }) => errors.length > 0);
                  return hasErrors ? (
                    <Alert
                      type="error"
                      showIcon
                      title="请先补齐登录信息"
                      style={{ marginBottom: 16 }}
                    />
                  ) : null;
                }}
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  登录企业端
                </Button>
              </Form.Item>
            </Form>

            <Typography.Text type="secondary">
              直接查看工作台：
              <Link href="/dashboard">进入企业端</Link>
            </Typography.Text>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
