'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Modal, Segmented, Space, Typography } from 'antd';

import { SmsCodeField } from '../../features/enterprise-auth/sms-code-field';
import {
  enterpriseAuthActionEndpoints,
  getEnterpriseAuthFallbackHint,
} from '../../features/enterprise-session/enterprise-auth-client';
import {
  getEnterpriseDemoSmsCode,
  getMockRoleFromPhone,
  loginEnterpriseBySms,
  loginEnterpriseAccount,
  resetEnterprisePassword,
  sendEnterpriseSmsCode,
} from '../../features/enterprise-session/enterprise-session';

type LoginMode = 'password' | 'sms';

interface LoginFormValues {
  phone: string;
  password: string;
  smsCode: string;
}

interface ResetPasswordFormValues {
  account: string;
  newPassword: string;
  confirmPassword: string;
  smsCode: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [form] = Form.useForm<LoginFormValues>();
  const [resetForm] = Form.useForm<ResetPasswordFormValues>();
  const [loginMode, setLoginMode] = useState<LoginMode>('password');
  const [error, setError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetTip, setResetTip] = useState('');
  const [resetError, setResetError] = useState('');

  async function handleSubmit(values: LoginFormValues) {
    setError('');
    try {
      if (loginMode === 'sms') {
        await loginEnterpriseBySms({ phone: values.phone, smsCode: values.smsCode });
      } else {
        await loginEnterpriseAccount(values);
      }
      document.cookie = `nuanyi_enterprise_mock_role=${getMockRoleFromPhone(values.phone)}; path=/; SameSite=Lax`;
      const redirectTarget = getSafeRedirectTarget(
        new URLSearchParams(window.location.search).get('redirect'),
      );
      router.push(redirectTarget);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '登录失败，请稍后重试');
    }
  }

  async function handleSendLoginSms() {
    try {
      await sendEnterpriseSmsCode(form.getFieldValue('phone'));
      setError(`演示验证码：${getEnterpriseDemoSmsCode()}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '验证码发送失败');
    }
  }

  function openResetModal() {
    setResetError('');
    setResetTip('');
    resetForm.setFieldsValue({ account: form.getFieldValue('phone') ?? '13800000000' });
    setResetOpen(true);
  }

  async function handleSendResetSms() {
    setResetError('');
    setResetTip('');
    try {
      await sendEnterpriseSmsCode(resetForm.getFieldValue('account'));
      setResetTip(`演示验证码：${getEnterpriseDemoSmsCode()}`);
    } catch (caught) {
      setResetError(caught instanceof Error ? caught.message : '验证码发送失败');
    }
  }

  async function handleResetPassword(values: ResetPasswordFormValues) {
    setResetError('');
    if (values.newPassword !== values.confirmPassword) {
      setResetError('两次输入的密码不一致');
      return;
    }

    try {
      await resetEnterprisePassword({
        phone: values.account,
        smsCode: values.smsCode,
        newPassword: values.newPassword,
      });
      resetForm.resetFields();
      setResetOpen(false);
      setError('密码已重置，请使用新密码登录');
    } catch (caught) {
      setResetError(caught instanceof Error ? caught.message : '密码重置失败');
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
                <Typography.Text type="secondary">
                  {getEnterpriseAuthFallbackHint()}
                </Typography.Text>
              </Space>

              <Form<LoginFormValues>
                form={form}
                layout="vertical"
                initialValues={{ phone: '13800000000', password: 'nuanyi-demo', smsCode: '123456' }}
                onFinish={handleSubmit}
                onFinishFailed={() => undefined}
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
                      setLoginMode(value as LoginMode);
                    }}
                  />
                </Form.Item>
                {error ? (
                  <Alert
                    type={error.includes('演示验证码') || error.includes('重置') ? 'success' : 'error'}
                    showIcon
                    title={error}
                    style={{ marginBottom: 16 }}
                  />
                ) : null}

                <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
                  <Input inputMode="tel" autoComplete="username" placeholder="请输入手机号" />
                </Form.Item>

                {loginMode === 'password' ? (
                  <>
                    <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
                      <Input.Password autoComplete="current-password" placeholder="请输入密码" />
                    </Form.Item>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -8, marginBottom: 16 }}>
                      <Button type="link" size="small" style={{ paddingInline: 0 }} onClick={openResetModal}>
                        忘记密码？
                      </Button>
                    </div>
                  </>
                ) : (
                  <Form.Item label="验证码" name="smsCode" rules={[{ required: true, message: '请输入验证码' }]}>
                    <SmsCodeField requireCaptcha onSendCode={handleSendLoginSms} />
                  </Form.Item>
                )}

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
              <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
                预留接口：密码登录 `{enterpriseAuthActionEndpoints.passwordLogin}`，短信登录、发送验证码、忘记密码重置待 API 接入。
              </Typography.Paragraph>
            </Card>
          </section>
        </div>
      </div>
      <Modal
        title="重置企业端密码"
        open={resetOpen}
        okText="确认重置"
        cancelText="取消"
        onCancel={() => {
          setResetOpen(false);
          setResetError('');
          setResetTip('');
        }}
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
            initialValues={{ account: '13800000000', smsCode: '123456' }}
            onFinish={handleResetPassword}
          >
            <Form.Item label="账号" name="account" rules={[{ required: true, message: '请输入账号' }]}>
              <Input autoComplete="username" placeholder="请输入账号" />
            </Form.Item>
            <Form.Item label="新密码" name="newPassword" rules={[{ required: true, message: '请输入新密码' }]}>
              <Input.Password autoComplete="new-password" placeholder="请输入新密码" />
            </Form.Item>
            <Form.Item
              label="确认新密码"
              name="confirmPassword"
              rules={[{ required: true, message: '请再次输入新密码' }]}
            >
              <Input.Password autoComplete="new-password" placeholder="请再次输入新密码" />
            </Form.Item>
            <Form.Item label="短信验证码" name="smsCode" rules={[{ required: true, message: '请输入短信验证码' }]}>
              <Input
                inputMode="numeric"
                placeholder="请输入短信验证码"
                addonAfter={
                  <Button type="link" size="small" onClick={handleSendResetSms}>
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

function getSafeRedirectTarget(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard';
  }

  return value;
}
