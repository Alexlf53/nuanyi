'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Space, Typography } from 'antd';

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
      const redirectTarget = getSafeRedirectTarget(
        new URLSearchParams(window.location.search).get('redirect'),
      );
      router.push(redirectTarget);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '登录失败，请稍后重试');
    }
  }

  return (
    <main className="enterprise-login">
      <div className="enterprise-login-shell">
        <div className="enterprise-login-panel">
          <section className="enterprise-login-main" aria-label="暖益企业端介绍">
            <div className="enterprise-login-intro">
              <Typography.Title level={1} style={{ margin: 0 }}>
                暖益企业端
              </Typography.Title>
              <div className="enterprise-login-tags" aria-label="企业端能力">
                <span>岗位发布</span>
                <span>简历处理</span>
                <span>面试邀约</span>
              </div>

              <div className="enterprise-login-visual">
                <Image
                  src="/auth/enterprise-login-illustration.png"
                  alt="企业招聘工作台插画"
                  width={1402}
                  height={1122}
                  className="enterprise-login-illustration"
                  priority
                />
              </div>
            </div>
          </section>

          <section className="enterprise-login-card-col" aria-label="企业端登录">
            <Card className="enterprise-login-card">
              <Space orientation="vertical" size={4} style={{ width: '100%' }}>
                <Typography.Title level={2} style={{ margin: 0 }}>
                  欢迎登录
                </Typography.Title>
                <Typography.Paragraph type="secondary" style={{ marginBottom: 18 }}>
                  请输入企业端账号信息。
                </Typography.Paragraph>
              </Space>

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
          </section>
        </div>
      </div>
    </main>
  );
}

function getSafeRedirectTarget(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard';
  }

  return value;
}
