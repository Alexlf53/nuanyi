'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Modal, Segmented, Space, Typography } from 'antd';

import { SmsCodeField } from '../../features/enterprise-auth/sms-code-field';
import {
  EnterpriseAuthApiError,
  loginEnterpriseByPassword,
  loginEnterpriseBySms,
  resetEnterprisePassword,
  sendEnterpriseSmsCode,
} from '../../features/enterprise-session/enterprise-auth-client';
import {
  saveEnterpriseSession,
} from '../../features/enterprise-session/enterprise-session';
import { EnterpriseCurrentPasswordModal } from '../../features/enterprise-session/enterprise-current-password-modal';
import { EnterpriseErrorToast } from '../../features/enterprise-shell/enterprise-error-toast';
import { enterpriseRegistrationUrl } from '../login-marketing-web';
import { runEnterpriseLoginOnce } from './login-submit-lock';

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
  const [firstPasswordOpen, setFirstPasswordOpen] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const loginInFlightRef = useRef(false);

  async function handleSubmit(values: LoginFormValues) {
    try {
      await runEnterpriseLoginOnce(loginInFlightRef, async () => {
        setLoginSubmitting(true);
        setError('');
        const session = loginMode === 'sms'
          ? await loginEnterpriseBySms({ phone: values.phone, code: values.smsCode })
          : await loginEnterpriseByPassword({ phone: values.phone, password: values.password });
        saveEnterpriseSession(session);
        if (session.mustChangePassword) {
          setFirstPasswordOpen(true);
        } else {
          router.push(getLoginRedirectTarget());
        }
      });
    } catch (caught) {
      setError(getErrorMessage(caught, '登录失败，请稍后重试'));
      setLoginSubmitting(false);
    }
  }

  async function handleSendLoginSms() {
    try {
      await sendEnterpriseSmsCode(form.getFieldValue('phone'), 'login');
      setError('验证码已发送');
    } catch (caught) {
      setError(getErrorMessage(caught, '验证码发送失败'));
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
      await sendEnterpriseSmsCode(resetForm.getFieldValue('account'), 'reset');
      setResetTip('验证码已发送');
    } catch (caught) {
      setResetError(getErrorMessage(caught, '验证码发送失败'));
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
        code: values.smsCode,
        nextPassword: values.newPassword,
      });
      resetForm.resetFields();
      setResetOpen(false);
      setError('密码已重置，请使用新密码登录');
    } catch (caught) {
      setResetError(getErrorMessage(caught, '密码重置失败'));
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
              </Space>

              <Form<LoginFormValues>
                form={form}
                layout="vertical"
                initialValues={{ phone: '', password: '', smsCode: '' }}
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
                    disabled={loginSubmitting}
                    onChange={(value) => {
                      setError('');
                      setLoginMode(value as LoginMode);
                    }}
                  />
                </Form.Item>
                {error?.includes('演示验证码') || error?.includes('重置') ? <Alert type="success" showIcon title={error} style={{ marginBottom: 16 }} /> : null}
                <EnterpriseErrorToast content={error && !error.includes('演示验证码') && !error.includes('重置') ? error : undefined} />

                <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
                  <Input inputMode="tel" autoComplete="username" placeholder="请输入手机号" />
                </Form.Item>

                {loginMode === 'password' ? (
                  <>
                    <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
                      <Input.Password autoComplete="current-password" placeholder="请输入密码" />
                    </Form.Item>
                  </>
                ) : (
                  <Form.Item label="验证码" name="smsCode" rules={[{ required: true, message: '请输入验证码' }]}>
                    <SmsCodeField onSendCode={handleSendLoginSms} />
                  </Form.Item>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -8, marginBottom: 16 }}>
                  <Space size={12}>
                    <Button type="link" size="small" style={{ paddingInline: 0 }} href={enterpriseRegistrationUrl} target="_blank" rel="noopener noreferrer">
                      注册
                    </Button>
                    {loginMode === 'password' ? (
                      <Button type="link" size="small" style={{ paddingInline: 0 }} onClick={openResetModal}>
                        忘记密码？
                      </Button>
                    ) : null}
                  </Space>
                </div>

                <Form.Item>
                  <EnterpriseLoginSubmitButton submitting={loginSubmitting} />
                </Form.Item>
              </Form>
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
          {resetTip ? <Alert type="success" showIcon title={resetTip} /> : null}
          <EnterpriseErrorToast content={resetError} />
          <Form<ResetPasswordFormValues>
            form={resetForm}
            layout="vertical"
            initialValues={{ account: '', smsCode: '' }}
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
                  <Button type="link" size="small" onClick={() => void handleSendResetSms()}>
                    发送验证码
                  </Button>
                }
              />
            </Form.Item>
          </Form>
        </Space>
      </Modal>
      <EnterpriseCurrentPasswordModal
        open={firstPasswordOpen}
        onClose={() => {
          setFirstPasswordOpen(false);
          router.push(getLoginRedirectTarget());
        }}
      />
    </main>
  );
}

export function EnterpriseLoginSubmitButton({ submitting }: { submitting: boolean }) {
  return (
    <Button type="primary" htmlType="submit" block loading={submitting} disabled={submitting}>
      登录企业端
    </Button>
  );
}

function getLoginRedirectTarget() {
  return getSafeRedirectTarget(new URLSearchParams(window.location.search).get('redirect'));
}

function getSafeRedirectTarget(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard';
  }

  return value;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof EnterpriseAuthApiError || error instanceof Error ? error.message : fallback;
}
