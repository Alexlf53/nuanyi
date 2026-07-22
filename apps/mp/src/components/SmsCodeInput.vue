<script setup lang="ts">
import { onUnmounted, ref } from 'vue';

const props = withDefaults(defineProps<{
  code: string;
  captcha?: string;
  requireCaptcha?: boolean;
  sendAction: () => Promise<boolean>;
}>(), {
  captcha: '',
  requireCaptcha: false
});

const emit = defineEmits<{
  'update:code': [value: string];
  'update:captcha': [value: string];
}>();

const seconds = ref(0);
const sending = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

function clearCountdownTimer() {
  if (timer === null) {
    return;
  }

  clearInterval(timer);
  timer = null;
}

function startCountdown() {
  seconds.value = 60;
  clearCountdownTimer();
  timer = setInterval(() => {
    seconds.value -= 1;
    if (seconds.value <= 0) {
      seconds.value = 0;
      clearCountdownTimer();
    }
  }, 1000);
}

onUnmounted(() => {
  clearCountdownTimer();
});

async function sendCode() {
  if (seconds.value > 0 || sending.value) {
    return;
  }

  sending.value = true;
  try {
    if (await props.sendAction()) {
      startCountdown();
    }
  } finally {
    sending.value = false;
  }
}

function getInputValue(event: InputEvent) {
  const detail = event.detail;
  const target = event.target;

  if (detail && typeof detail === 'object') {
    const value = (detail as { value?: unknown }).value;
    return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  }

  return target instanceof HTMLInputElement
    ? target.value
    : '';
}

function updateCaptcha(event: InputEvent) {
  emit('update:captcha', getInputValue(event));
}

function updateCode(event: InputEvent) {
  emit('update:code', getInputValue(event));
}
</script>

<template>
  <view class="sms-code-input">
    <view v-if="props.requireCaptcha" class="sms-code-input__row">
      <input
        class="sms-code-input__input"
        :value="props.captcha"
        aria-label="图形验证码"
        placeholder="请输入图形验证码"
        @input="updateCaptcha"
      />
      <text class="sms-code-input__captcha">NY8K</text>
    </view>
    <view class="sms-code-input__row">
      <input
        class="sms-code-input__input"
        :value="props.code"
        aria-label="短信验证码"
        placeholder="请输入短信验证码"
        type="number"
        maxlength="6"
        @input="updateCode"
      />
      <button class="sms-code-input__button" :class="{ 'is-disabled': seconds > 0 || sending }" :disabled="seconds > 0 || sending" aria-label="获取短信验证码" @tap="sendCode">
        {{ seconds > 0 ? `${seconds}s` : sending ? '发送中...' : '获取验证码' }}
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.sms-code-input {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.sms-code-input__row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.sms-code-input__input {
  flex: 1;
  min-width: 0;
  border: 1rpx solid var(--ny-color-border);
  border-radius: 18rpx;
  background: #ffffff;
  padding: 22rpx 24rpx;
  color: var(--ny-color-text);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
}

.sms-code-input__button,
.sms-code-input__captcha {
  flex-shrink: 0;
  border: 0;
  border-radius: 18rpx;
  background: rgba(16, 167, 163, 0.1);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
  padding: 18rpx 22rpx;
}

.sms-code-input__button::after {
  border: 0;
}

.sms-code-input__button.is-disabled {
  color: var(--ny-color-text-muted);
}
</style>
