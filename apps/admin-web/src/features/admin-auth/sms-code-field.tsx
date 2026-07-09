'use client';

import { Button, Input, Space } from 'antd';
import { useState } from 'react';

interface SmsCodeFieldProps {
  captchaPlaceholder?: string;
  codePlaceholder?: string;
  onSendCode: () => Promise<void>;
  requireCaptcha?: boolean;
}

export function SmsCodeField({
  captchaPlaceholder = '请输入图形验证码',
  codePlaceholder = '请输入短信验证码',
  onSendCode,
  requireCaptcha = false,
}: SmsCodeFieldProps) {
  const [sending, setSending] = useState(false);
  const [seconds, setSeconds] = useState(0);

  async function handleSend() {
    if (seconds > 0 || sending) {
      return;
    }

    setSending(true);
    try {
      await onSendCode();
      startCountdown();
    } finally {
      setSending(false);
    }
  }

  function startCountdown() {
    setSeconds(60);
    let nextSeconds = 60;
    const timer = window.setInterval(() => {
      nextSeconds -= 1;
      setSeconds(nextSeconds);
      if (nextSeconds <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);
  }

  return (
    <Space direction="vertical" size={8} style={{ width: '100%' }}>
      {requireCaptcha ? (
        <Input
          autoComplete="off"
          placeholder={captchaPlaceholder}
          addonAfter={<span style={{ color: '#0f766e', fontWeight: 700 }}>NY8K</span>}
        />
      ) : null}
      <Input
        autoComplete="one-time-code"
        placeholder={codePlaceholder}
        addonAfter={
          <Button type="link" loading={sending} disabled={seconds > 0} onClick={handleSend}>
            {seconds > 0 ? `${seconds}s` : '获取验证码'}
          </Button>
        }
      />
    </Space>
  );
}
