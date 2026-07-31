const MAINLAND_MOBILE_PATTERN = /^1[3-9]\d{9}$/;

export function validateMainlandMobile(value: string) {
  return MAINLAND_MOBILE_PATTERN.test(value.trim()) ? '' : '请输入正确的11位手机号';
}

export function validateWechat(value: string) {
  return value.trim().length >= 4 ? '' : '微信号至少4个字符';
}
