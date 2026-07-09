'use client';

import { LockOutlined, MobileOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Modal, Segmented, Space, Typography } from 'antd';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  getAdminDemoSmsCode,
  loginAdminByPassword,
  loginAdminBySms,
  resetAdminPassword,
  sendAdminSmsCode,
  type AdminLoginMode,
} from '../../features/admin-auth/admin-auth';
import { SmsCodeField } from '../../features/admin-auth/sms-code-field';

const { Title } = Typography;

type LoginFormValues = {
  account: string;
  mobile: string;
  password: string;
  smsCode: string;
};

type ResetPasswordFormValues = {
  mobile: string;
  smsCode: string;
  newPassword: string;
};

const platformHighlights = ['企业入驻审核', '平台代录', '风控复核', '线索分配', '操作留痕'];
const defaultAdminRedirect = '/audit';

function getSafeRedirectTarget(value: string | null) {
  if (!value) {
    return defaultAdminRedirect;
  }

  return value.startsWith('/') && !value.startsWith('//') ? value : defaultAdminRedirect;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [form] = Form.useForm<LoginFormValues>();
  const [resetForm] = Form.useForm<ResetPasswordFormValues>();
  const [loginMode, setLoginMode] = useState<AdminLoginMode>('password');
  const [error, setError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetTip, setResetTip] = useState('');

  const handleLogin = async (values: LoginFormValues) => {
    setError('');

    try {
      if (loginMode === 'sms') {
        await loginAdminBySms({ mobile: values.mobile, smsCode: values.smsCode });
      } else {
        await loginAdminByPassword({ account: values.account, password: values.password });
      }

      const redirect = new URLSearchParams(window.location.search).get('redirect');
      router.push(getSafeRedirectTarget(redirect));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '登录失败，请稍后重试');
    }
  };

  const handleSendLoginSms = async () => {
    const mobile = form.getFieldValue('mobile');
    try {
      await sendAdminSmsCode(mobile);
      setError(`演示验证码：${getAdminDemoSmsCode()}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '验证码发送失败');
    }
  };

  const handleSendResetSms = async () => {
    const mobile = resetForm.getFieldValue('mobile');
    setResetError('');
    try {
      await sendAdminSmsCode(mobile);
      setResetTip(`演示验证码：${getAdminDemoSmsCode()}`);
    } catch (caught) {
      setResetError(caught instanceof Error ? caught.message : '验证码发送失败');
    }
  };

  const handleResetPassword = async (values: ResetPasswordFormValues) => {
    setResetError('');
    try {
      await resetAdminPassword(values);
      setResetOpen(false);
      resetForm.resetFields();
      setError('密码已重置，请使用新密码登录');
    } catch (caught) {
      setResetError(caught instanceof Error ? caught.message : '密码重置失败');
    }
  };

  return (
    <main className="admin-login">
      <div className="admin-login-shell">
        <div className="admin-login-panel">
          <section className="admin-login-main" aria-label="平台管理能力说明">
            <div className="admin-login-intro">
              <Title level={1}>暖益平台端</Title>
              <div className="admin-login-tags">
                {platformHighlights.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>

              <div className="admin-login-visual">
                <Image
                  src="/auth/platform-login-illustration.png"
                  alt="平台审核与运营中台插画"
                  width={1398}
                  height={1124}
                  className="admin-login-illustration"
                  priority
                />
              </div>
            </div>
          </section>

          <section className="admin-login-card-col" aria-labelledby="admin-login-title">
            <Card className="admin-login-card">
              <Title id="admin-login-title" level={2}>
                欢迎登录
              </Title>

              <Form<LoginFormValues>
                form={form}
                layout="vertical"
                initialValues={{
                  account: 'admin@nuanyi.local',
                  mobile: '13800000000',
                  password: 'nuanyi-demo',
                  smsCode: '123456',
                }}
                onFinish={handleLogin}
                requiredMark={false}
              >
                <Form.Item>
                  <Segmented
                    block
                    options={[
                      { label: '密码登录', value: 'password' },
                      { label: '验证码登录', value: 'sms' },
                    ]}
                    value={loginMode}
                    onChange={(value) => {
                      setError('');
                      setLoginMode(value as AdminLoginMode);
                    }}
                  />
                </Form.Item>
                {error ? (
                  <Alert type={error.includes('演示验证码') || error.includes('重置') ? 'success' : 'error'} showIcon title={error} style={{ marginBottom: 16 }} />
                ) : null}
                {loginMode === 'password' ? (
                  <>
                <Form.Item
                  label="账号"
                  name="account"
                  rules={[{ required: true, message: '请输入账号' }]}
                >
                  <Input
                    autoComplete="username"
                    prefix={<UserOutlined />}
                    placeholder="请输入账号"
                    size="large"
                  />
                </Form.Item>
                <Form.Item
                  label="密码"
                  name="password"
                  rules={[{ required: true, message: '请输入密码' }]}
                >
                  <Input.Password
                    autoComplete="current-password"
                    prefix={<LockOutlined />}
                    placeholder="请输入密码"
                    size="large"
                  />
                </Form.Item>
                  </>
                ) : (
                  <>
                    <Form.Item
                      label="手机号"
                      name="mobile"
                      rules={[{ required: true, message: '请输入手机号' }]}
                    >
                      <Input
                        autoComplete="tel"
                        inputMode="tel"
                        prefix={<MobileOutlined />}
                        placeholder="请输入手机号"
                        size="large"
                      />
                    </Form.Item>
                    <Form.Item
                      label="验证码"
                      name="smsCode"
                      rules={[{ required: true, message: '请输入验证码' }]}
                    >
                      <SmsCodeField requireCaptcha onSendCode={handleSendLoginSms} />
                    </Form.Item>
                  </>
                )}
                <Button
                  block
                  className="admin-login-submit"
                  htmlType="submit"
                  size="large"
                  type="primary"
                >
                  登录平台端
                </Button>
              </Form>
              <div className="admin-login-auth-actions">
                <Button type="link" onClick={() => setResetOpen(true)}>
                  忘记密码
                </Button>
              </div>
              <div className="admin-login-direct-link">
                直接查看工作台：
                <Button
                  type="link"
                  onClick={() => {
                    router.push(defaultAdminRedirect);
                  }}
                >
                  进入平台端
                </Button>
              </div>
            </Card>
          </section>
        </div>
      </div>
      <Modal
        title="重置平台端密码"
        open={resetOpen}
        okText="确认重置"
        cancelText="取消"
        onCancel={() => setResetOpen(false)}
        onOk={() => resetForm.submit()}
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Typography.Text type="secondary">
            当前为演示验证码流程，真实短信与密码策略由后续 API/auth 接管。
          </Typography.Text>
          {resetTip ? <Alert type="success" showIcon title={resetTip} /> : null}
          {resetError ? <Alert type="error" showIcon title={resetError} /> : null}
          <Form<ResetPasswordFormValues>
            form={resetForm}
            layout="vertical"
            initialValues={{ mobile: '13800000000', smsCode: '123456' }}
            onFinish={handleResetPassword}
            requiredMark={false}
          >
            <Form.Item label="手机号" name="mobile" rules={[{ required: true, message: '请输入手机号' }]}>
              <Input inputMode="tel" autoComplete="tel" placeholder="请输入绑定手机号" />
            </Form.Item>
            <Form.Item label="验证码" name="smsCode" rules={[{ required: true, message: '请输入验证码' }]}>
              <SmsCodeField requireCaptcha onSendCode={handleSendResetSms} />
            </Form.Item>
            <Form.Item label="新密码" name="newPassword" rules={[{ required: true, message: '请输入新密码' }]}>
              <Input.Password autoComplete="new-password" placeholder="至少 6 位" />
            </Form.Item>
          </Form>
        </Space>
      </Modal>
    </main>
  );
}
