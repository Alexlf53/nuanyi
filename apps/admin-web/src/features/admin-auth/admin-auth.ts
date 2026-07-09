export type AdminLoginMode = 'password' | 'sms';

export interface AdminPasswordLoginInput {
  account: string;
  password: string;
}

export interface AdminSmsLoginInput {
  mobile: string;
  smsCode: string;
}

export interface AdminResetPasswordInput {
  mobile: string;
  smsCode: string;
  newPassword: string;
}

const adminDemoMobile = '13800000000';
const adminDemoAccount = 'admin@nuanyi.local';
const adminDemoPassword = 'nuanyi-demo';
const demoSmsCode = '123456';

export async function sendAdminSmsCode(mobile: string): Promise<void> {
  await waitForMockLatency();

  if (!isMobile(mobile)) {
    throw new Error('请输入正确手机号');
  }
}

export async function loginAdminByPassword(input: AdminPasswordLoginInput): Promise<void> {
  await waitForMockLatency();

  if (input.account.trim() !== adminDemoAccount || input.password !== adminDemoPassword) {
    throw new Error('账号或密码不正确');
  }
}

export async function loginAdminBySms(input: AdminSmsLoginInput): Promise<void> {
  await waitForMockLatency();

  if (input.mobile.trim() !== adminDemoMobile || input.smsCode.trim() !== demoSmsCode) {
    throw new Error('手机号或验证码不正确');
  }
}

export async function resetAdminPassword(input: AdminResetPasswordInput): Promise<void> {
  await waitForMockLatency();

  if (!isMobile(input.mobile)) {
    throw new Error('请输入正确手机号');
  }

  if (input.smsCode.trim() !== demoSmsCode) {
    throw new Error('验证码不正确');
  }

  if (input.newPassword.length < 6) {
    throw new Error('新密码至少 6 位');
  }
}

export function getAdminDemoSmsCode() {
  return demoSmsCode;
}

function isMobile(value: string) {
  return /^1\d{10}$/.test(value.trim());
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
