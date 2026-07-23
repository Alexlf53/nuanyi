<script setup lang="ts">
import { computed, ref } from 'vue';
import SmsCodeInput from '@/components/SmsCodeInput.vue';
import {
  resetMiniappPassword,
  resetMiniappPasswordCurrent,
  sendMiniappSmsCode
} from '@/adapters/miniapp-session';

const props = withDefaults(defineProps<{
  title?: string;
  helper?: string;
  mobile?: string;
  submitText?: string;
  cancelText?: string;
  currentSession?: boolean;
}>(), {
  title: '重置密码',
  helper: '通过账号获取验证码后，重新设置登录密码。',
  mobile: '',
  submitText: '确认重置',
  cancelText: '取消',
  currentSession: false
});

const emit = defineEmits<{
  success: [];
  cancel: [];
}>();

const account = ref(props.mobile);
const newPassword = ref('');
const confirmPassword = ref('');
const smsCode = ref('');
const captcha = ref('');
const submitting = ref(false);

const canCancel = computed(() => Boolean(emit));

async function sendCode() {
  if (!account.value.trim()) {
    uni.showToast({ title: '请先输入账号手机号', icon: 'none' });
    return false;
  }
  try {
    await sendMiniappSmsCode(account.value, 'reset');
    uni.showToast({ title: '验证码已发送', icon: 'none' });
    return true;
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '验证码发送失败', icon: 'none' });
    return false;
  }
}

async function submitReset() {
  if (!props.currentSession && !/^1\d{10}$/.test(account.value.trim())) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' });
    return;
  }
  if (newPassword.value.length < 6 || newPassword.value.length > 64) {
    uni.showToast({ title: '密码长度需为 6-64 位', icon: 'none' });
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    uni.showToast({ title: '两次输入的新密码不一致', icon: 'none' });
    return;
  }

  submitting.value = true;
  try {
    if (props.currentSession) {
      await resetMiniappPasswordCurrent({ smsCode: smsCode.value, newPassword: newPassword.value });
    } else {
      await resetMiniappPassword({ mobile: account.value, smsCode: smsCode.value, newPassword: newPassword.value });
    }
    uni.showToast({ title: '密码已重置', icon: 'none' });
    emit('success');
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '密码重置失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <view class="reset-password-form">
    <view class="reset-password-form__header">
      <text class="reset-password-form__title">{{ title }}</text>
      <text v-if="helper" class="reset-password-form__desc">{{ helper }}</text>
    </view>

    <view v-if="!currentSession || !account" class="reset-password-form__field">
      <template>
        <text class="reset-password-form__label">账号</text>
        <text v-if="currentSession" class="reset-password-form__desc">当前会话未保存手机号，仅用于发送验证码；重置仍校验当前 Bearer 账号。</text>
        <input v-model="account" class="reset-password-form__input" type="number" maxlength="11" aria-label="账号手机号" placeholder="请输入账号手机号" />
      </template>
    </view>
    <view v-else class="reset-password-form__session-phone" role="status">将向当前账号绑定手机号发送验证码</view>

    <view class="reset-password-form__field">
      <text class="reset-password-form__label">新密码</text>
      <input v-model="newPassword" class="reset-password-form__input" password aria-label="新密码" placeholder="至少 6 位" />
    </view>

    <view class="reset-password-form__field">
      <text class="reset-password-form__label">确认新密码</text>
      <input v-model="confirmPassword" class="reset-password-form__input" password aria-label="确认新密码" placeholder="请再次输入新密码" />
    </view>

    <view class="reset-password-form__field">
      <text class="reset-password-form__label">短信验证码</text>
      <SmsCodeInput v-model:code="smsCode" v-model:captcha="captcha" :send-action="sendCode" />
    </view>

    <view class="reset-password-form__actions">
      <button v-if="canCancel" class="reset-password-form__secondary" :aria-label="cancelText" @tap="emit('cancel')">{{ cancelText }}</button>
      <button class="reset-password-form__submit" :disabled="submitting" :aria-label="submitText" @tap="submitReset">{{ submitting ? '提交中...' : submitText }}</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.reset-password-form {
  display: flex;
  flex-direction: column;
  gap: 34rpx;
}

.reset-password-form__header,
.reset-password-form__field {
  display: flex;
  flex-direction: column;
}

.reset-password-form__header,
.reset-password-form__field,
.reset-password-form__actions {
  gap: 12rpx;
}

.reset-password-form__title {
  color: var(--ny-color-text);
  font-size: 44rpx;
  font-weight: 800;
  line-height: 1.2;
}

.reset-password-form__desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.reset-password-form__label {
  color: var(--ny-color-text);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

.reset-password-form__input {
  border: 1rpx solid var(--ny-color-border);
  border-radius: 18rpx;
  background: #ffffff;
  padding: 22rpx 24rpx;
  color: var(--ny-color-text);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
}

.reset-password-form__actions {
  display: grid;
  grid-template-columns: 30% 1fr;
  align-items: center;
  gap: 18rpx;
}

.reset-password-form__submit,
.reset-password-form__secondary {
  display: block;
  width: 100%;
  height: 88rpx;
  min-height: 88rpx;
  border: 0;
  border-radius: 22rpx;
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reset-password-form__submit {
  background: var(--ny-color-primary);
  color: #ffffff;
  font-weight: 800;
}

.reset-password-form__secondary {
  background: rgba(16, 167, 163, 0.1);
  color: var(--ny-color-primary);
}


.reset-password-form__submit::after,
.reset-password-form__secondary::after {
  border: 0;
}

:global(.ny-large-text) .reset-password-form__title {
  font-size: var(--ny-font-title-size);
  line-height: var(--ny-font-title-line);
}
</style>
