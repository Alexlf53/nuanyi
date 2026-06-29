'use client';

import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Typography } from 'antd';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const { Title } = Typography;

type LoginFormValues = {
  account: string;
  password: string;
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

  const handleLogin = () => {
    // P0 mock 登录也必须守住跳转边界；真实 session、权限和 redirect 白名单后续由 API/auth 切片接管。
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    router.push(getSafeRedirectTarget(redirect));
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
                layout="vertical"
                initialValues={{
                  account: 'admin@nuanyi.local',
                  password: 'nuanyi-demo',
                }}
                onFinish={handleLogin}
                requiredMark={false}
              >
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
    </main>
  );
}
