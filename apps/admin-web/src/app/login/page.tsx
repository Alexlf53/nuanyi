'use client';

import { LockOutlined, MobileOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Modal, Segmented, Space, Typography } from 'antd';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { SmsCodeField } from '../../features/admin-auth/sms-code-field';
import { createLoginSubmitGate } from '../../features/admin-auth/login-submit-gate';
import { AdminAuthApiError, adminAuthClient } from '../../features/platform-pages/shared/admin-auth-client';
import { saveAdminSession } from '../../features/platform-pages/shared/admin-api-client';
import { AdminErrorToast } from '../../features/admin-error-toast';

const { Title } = Typography;

type LoginMode = 'password' | 'sms';

type LoginFormValues = {
  account: string;
  mobile: string;
  password: string;
  smsCode: string;
};

type ResetPasswordFormValues = {
  mobile: string;
  nextPassword: string;
  confirmPassword: string;
  code: string;
};

const platformHighlights = ['公司入驻审核', '平台代录', '风控复核', '线索分配', '操作留痕'];
const defaultAdminRedirect = '/dashboard';

function getSafeRedirectTarget(value: string | null) {
  if (!value) {
    return defaultAdminRedirect;
  }

  return value.startsWith('/') && !value.startsWith('//') ? value : defaultAdminRedirect;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof AdminAuthApiError || error instanceof Error ? error.message : fallback;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [form] = Form.useForm<LoginFormValues>();
  const [resetForm] = Form.useForm<ResetPasswordFormValues>();
  const [loginMode, setLoginMode] = useState<LoginMode>('password');
  const [error, setError] = useState(() => (
    typeof window !== 'undefined'
      && new URLSearchParams(window.location.search).get('reason') === 'session-expired'
      ? '登录状态已失效，请重新登录'
      : ''
  ));
  const [resetOpen, setResetOpen] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetTip, setResetTip] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitGateRef = useRef(createLoginSubmitGate());
  const [sendingResetCode, setSendingResetCode] = useState(false);

  const pushRedirect = () => {
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    router.push(getSafeRedirectTarget(redirect));
  };

  const handleLogin = async (values: LoginFormValues) => {
    if (submitGateRef.current.isSubmitting()) {
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await submitGateRef.current.run(async () => {
        const session = loginMode === 'sms'
          ? await adminAuthClient.loginBySms({ mobile: values.mobile.trim(), code: values.smsCode.trim() })
          : await adminAuthClient.loginByPassword({ account: values.account.trim(), password: values.password });
        saveAdminSession(session);
        pushRedirect();
      });
    } catch (caught) {
      submitGateRef.current.reset();
      setSubmitting(false);
      setError(getErrorMessage(caught, '登录失败，请稍后重试'));
    }
  };

  const handleSendLoginSms = async () => {
    const mobile = form.getFieldValue('mobile');
    setError('');

    try {
      await adminAuthClient.sendSmsCode({ mobile, scene: 'login' });
      setError('验证码已发送');
    } catch (caught) {
      setError(getErrorMessage(caught, '验证码发送失败'));
    }
  };

  const openResetModal = () => {
    setResetError('');
    setResetTip('');
    resetForm.setFieldValue('mobile', form.getFieldValue('mobile') ?? '');
    setResetOpen(true);
  };

  const handleSendResetSms = async () => {
    const mobile = resetForm.getFieldValue('mobile');
    setResetError('');
    setResetTip('');
    setSendingResetCode(true);

    try {
      await adminAuthClient.sendSmsCode({ mobile, scene: 'reset' });
      setResetTip('验证码已发送');
    } catch (caught) {
      setResetError(getErrorMessage(caught, '验证码发送失败'));
    } finally {
      setSendingResetCode(false);
    }
  };

  const handleResetPassword = async (values: ResetPasswordFormValues) => {
    setResetError('');
    setSubmitting(true);

    try {
      await adminAuthClient.resetPassword({
        mobile: values.mobile.trim(),
        code: values.code.trim(),
        nextPassword: values.nextPassword,
      });
      setResetOpen(false);
      resetForm.resetFields();
      setError('密码已重置，请使用新密码登录');
    } catch (caught) {
      setResetError(getErrorMessage(caught, '密码重置失败'));
    } finally {
      setSubmitting(false);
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
                  account: '',
                  mobile: '',
                  password: '',
                  smsCode: '',
                }}
                onFinish={handleLogin}
                requiredMark={false}
              >
                <Form.Item>
                  <Segmented
                    block
                    disabled={submitting}
                    options={[
                      { label: '密码登录', value: 'password' },
                      { label: '验证码登录', value: 'sms' },
                    ]}
                    value={loginMode}
                    onChange={(value) => {
                      setError('');
                      setLoginMode(value as LoginMode);
                    }}
                  />
                </Form.Item>
                {error?.includes('已发送') || error?.includes('重置') ? <Alert type="success" showIcon title={error} style={{ marginBottom: 16 }} /> : null}
                <AdminErrorToast content={error && !error.includes('已发送') && !error.includes('重置') ? error : undefined} />
                {loginMode === 'password' ? (
                  <>
                    <Form.Item label="账号" name="account" rules={[{ required: true, message: '请输入账号' }]}>
                      <Input
                        autoComplete="username"
                        disabled={submitting}
                        prefix={<UserOutlined />}
                        placeholder="请输入账号"
                        size="large"
                      />
                    </Form.Item>
                    <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
                      <Input.Password
                        autoComplete="current-password"
                        disabled={submitting}
                        prefix={<LockOutlined />}
                        placeholder="请输入密码"
                        size="large"
                      />
                    </Form.Item>
                    <div className="admin-login-forgot-password">
                      <Button type="link" disabled={submitting} onClick={openResetModal}>
                        忘记密码？
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <Form.Item label="手机号" name="mobile" rules={[{ required: true, message: '请输入手机号' }]}>
                      <Input
                        autoComplete="tel"
                        disabled={submitting}
                        inputMode="tel"
                        prefix={<MobileOutlined />}
                        placeholder="请输入手机号"
                        size="large"
                      />
                    </Form.Item>
                    <Form.Item label="验证码" name="smsCode" rules={[{ required: true, message: '请输入验证码' }]}>
                      <SmsCodeField disabled={submitting} onSendCode={handleSendLoginSms} />
                    </Form.Item>
                  </>
                )}
                <Button
                  block
                  className="admin-login-submit"
                  htmlType="submit"
                  disabled={submitting}
                  loading={submitting}
                  size="large"
                  type="primary"
                >
                  登录平台端
                </Button>
              </Form>
            </Card>
          </section>
        </div>
      </div>
      <Modal
        title="重置平台端密码"
        open={resetOpen}
        okText="确认重置"
        cancelText="取消"
        confirmLoading={submitting}
        onCancel={() => setResetOpen(false)}
        onOk={() => resetForm.submit()}
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          {resetTip ? <Alert type="success" showIcon title={resetTip} /> : null}
          <AdminErrorToast content={resetError} />
          <Form<ResetPasswordFormValues>
            form={resetForm}
            layout="vertical"
            initialValues={{ mobile: '', code: '' }}
            onFinish={handleResetPassword}
            requiredMark={false}
          >
            <Form.Item label="绑定手机号" name="mobile" rules={[{ required: true, message: '请输入绑定手机号' }]}>
              <Input autoComplete="tel" inputMode="tel" placeholder="请输入绑定手机号" />
            </Form.Item>
            <Form.Item label="新密码" name="nextPassword" rules={[{ required: true, message: '请输入新密码' }]}>
              <Input.Password autoComplete="new-password" placeholder="至少 6 位" />
            </Form.Item>
            <Form.Item
              label="确认新密码"
              name="confirmPassword"
              dependencies={['nextPassword']}
              rules={[
                { required: true, message: '请再次输入新密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    return !value || getFieldValue('nextPassword') === value
                      ? Promise.resolve()
                      : Promise.reject(new Error('两次输入的密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" placeholder="请再次输入新密码" />
            </Form.Item>
            <Form.Item label="短信验证码" name="code" rules={[{ required: true, message: '请输入短信验证码' }]}>
              <Input
                placeholder="请输入短信验证码"
                addonAfter={
                  <Button type="link" size="small" loading={sendingResetCode} onClick={handleSendResetSms}>
                    发送验证码
                  </Button>
                }
              />
            </Form.Item>
          </Form>
        </Space>
      </Modal>
    </main>
  );
}
