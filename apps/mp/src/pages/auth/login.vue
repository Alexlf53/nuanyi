<script setup lang="ts">
import { ref } from 'vue';
import SmsCodeInput from '@/components/SmsCodeInput.vue';
import ResetPasswordForm from '@/components/ResetPasswordForm.vue';
import { useLargeText } from '@/composables/useLargeText';
import {
  loginMiniappByPassword,
  loginMiniappBySms,
  clearMiniappSession,
  sendMiniappSmsCode,
  type MiniappLoginMode
} from '@/adapters/miniapp-session';
import { consumeMiniappPendingRoute, resetMiniappLoginRedirectState } from '@/adapters/miniapp-auth-gate';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';

const mode = ref<MiniappLoginMode>('password');
const mobile = ref('');
const password = ref('');
const smsCode = ref('');
const captcha = ref('');
const forgotPasswordOpen = ref(false);
const firstPasswordOpen = ref(false);
const firstPasswordMobile = ref('');
const loginSubmitting = ref(false);
const { largeTextEnabled } = useLargeText();
resetMiniappLoginRedirectState();

function switchMode(nextMode: MiniappLoginMode) {
  mode.value = nextMode;
}

async function sendCode() {
  if (!mobile.value.trim()) {
    uni.showToast({ title: '请先输入手机号', icon: 'none' });
    return false;
  }
  try {
    await sendMiniappSmsCode(mobile.value);
    uni.showToast({ title: '验证码已发送', icon: 'none' });
    return true;
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '验证码发送失败', icon: 'none' });
    return false;
  }
}

async function submitLogin() {
  if (loginSubmitting.value) return;
  loginSubmitting.value = true;
  try {
    if (mode.value === 'sms') {
      const result = await loginMiniappBySms({ mobile: mobile.value, smsCode: smsCode.value });
      if (result.registration === 'registered') {
        firstPasswordMobile.value = mobile.value.trim();
        firstPasswordOpen.value = true;
        uni.showToast({ title: '可设置登录密码，也可稍后设置', icon: 'none' });
        return;
      }
    } else {
      await loginMiniappByPassword({ mobile: mobile.value, password: password.value });
    }

    uni.showToast({ title: '登录成功', icon: 'none' });
    continueAfterLogin();
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '登录失败', icon: 'none' });
  } finally {
    loginSubmitting.value = false;
  }
}

function openForgotPassword() {
  forgotPasswordOpen.value = true;
}

function closeForgotPassword() {
  forgotPasswordOpen.value = false;
}

function handleForgotPasswordSuccess() {
  forgotPasswordOpen.value = false;
  clearMiniappSession();
  uni.showToast({ title: '密码已重置，请重新登录', icon: 'none' });
  setTimeout(() => uni.reLaunch({ url: '/pages/auth/login' }), 300);
}

function skipFirstPassword() {
  firstPasswordOpen.value = false;
  continueAfterLogin();
}

function handleFirstPasswordSuccess() {
  firstPasswordOpen.value = false;
  clearMiniappSession();
  uni.showToast({ title: '密码已设置，请重新登录', icon: 'none' });
  setTimeout(() => uni.reLaunch({ url: '/pages/auth/login' }), 300);
}

function continueAfterLogin() {
  const pendingRoute = consumeMiniappPendingRoute();
  resetMiniappLoginRedirectState();
  if (pendingRoute) {
    const route = pendingRoute.split('?')[0];
    if (route === '/pages/jobs/index' || route === '/pages/records/index' || route === '/pages/profile/index') {
      uni.switchTab({ url: pendingRoute });
    } else {
      navigateToMiniappPage(pendingRoute);
    }
    return;
  }
  uni.switchTab({ url: '/pages/profile/index' });
}
</script>

<template>
  <view class="auth-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="auth-page__hero">
      <text class="auth-page__eyebrow">暖益求职者端</text>
      <text class="auth-page__title">欢迎登录</text>
    </view>

    <view class="auth-page__card ny-card">
      <view class="auth-page__tabs">
        <button class="auth-page__tab" :class="{ 'is-active': mode === 'password' }" role="tab" :aria-selected="mode === 'password'" aria-label="密码登录" @tap="switchMode('password')">密码登录</button>
        <button class="auth-page__tab" :class="{ 'is-active': mode === 'sms' }" role="tab" :aria-selected="mode === 'sms'" aria-label="验证码登录" @tap="switchMode('sms')">验证码登录</button>
      </view>

      <label class="auth-page__field">
        <text class="auth-page__label">手机号</text>
        <input v-model="mobile" class="auth-page__input" type="number" maxlength="11" aria-label="手机号" placeholder="请输入手机号" />
      </label>

      <label v-if="mode === 'password'" class="auth-page__field">
        <text class="auth-page__label">密码</text>
        <input v-model="password" class="auth-page__input" password aria-label="密码" placeholder="请输入密码" />
      </label>

      <view v-else class="auth-page__field">
        <text class="auth-page__label">验证码</text>
        <SmsCodeInput v-model:code="smsCode" v-model:captcha="captcha" :send-action="sendCode" />
      </view>

      <view class="auth-page__actions">
        <button class="auth-page__link ny-plain-button" aria-label="忘记密码" @tap="openForgotPassword">忘记密码</button>
        <button class="auth-page__submit" :disabled="loginSubmitting" aria-label="登录" @tap="submitLogin">{{ loginSubmitting ? '登录中...' : '登录' }}</button>
      </view>
    </view>

    <view v-if="forgotPasswordOpen" class="auth-page__dialog" role="dialog" aria-label="忘记密码">
      <view class="auth-page__mask" aria-hidden="true" @tap="closeForgotPassword" />
      <view class="auth-page__sheet ny-card">
        <ResetPasswordForm
          title="忘记密码"
          helper=""
          :mobile="mobile"
          submit-text="确认重置"
          @success="handleForgotPasswordSuccess"
          @cancel="closeForgotPassword"
        />
      </view>
    </view>

    <view v-if="firstPasswordOpen" class="auth-page__dialog" role="dialog" aria-label="设置登录密码">
      <view class="auth-page__mask" aria-hidden="true" />
      <view class="auth-page__sheet ny-card">
        <ResetPasswordForm
          title="设置登录密码"
          helper="可选设置，设置后可使用手机号和密码登录。"
          :mobile="firstPasswordMobile"
          submit-text="保存密码"
          cancel-text="跳过设置"
          @success="handleFirstPasswordSuccess"
          @cancel="skipFirstPassword"
        />
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.auth-page {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  gap: 28rpx;
  padding: 44rpx var(--ny-page-padding-x);
  padding-bottom: 180rpx;
  background: linear-gradient(180deg, rgba(16, 167, 163, 0.12), rgba(244, 245, 245, 0) 360rpx);
}

.auth-page__hero {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 24rpx 8rpx;
}

.auth-page__eyebrow,
.auth-page__desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.auth-page__title {
  color: var(--ny-color-text);
  font-size: var(--ny-font-title-size);
  font-weight: 800;
  line-height: 1.2;
}

.auth-page__card {
  display: flex;
  flex-direction: column;
  gap: 26rpx;
  padding: 32rpx;
}

.auth-page__tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12rpx;
  border-radius: 20rpx;
  background: #f4f5f5;
  padding: 8rpx;
}

.auth-page__tab {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 16rpx;
  background: transparent;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 18rpx 0;
}

.auth-page__tab::after,
.auth-page__submit::after,
.auth-page__link::after {
  border: 0;
}

.auth-page__tab.is-active {
  background: #ffffff;
  color: var(--ny-color-primary);
  font-weight: 700;
}

.auth-page__field {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.auth-page__label {
  color: var(--ny-color-text);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

.auth-page__input {
  border: 1rpx solid var(--ny-color-border);
  border-radius: 18rpx;
  background: #ffffff;
  padding: 22rpx 24rpx;
  color: var(--ny-color-text);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
}

.auth-page__submit {
  display: block;
  width: 100%;
  height: 88rpx;
  min-height: 88rpx;
  border: 0;
  border-radius: 22rpx;
  background: var(--ny-color-primary);
  color: #ffffff;
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-page__actions {
  position: fixed;
  z-index: 20;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  grid-template-columns: 30% 1fr;
  align-items: center;
  min-height: 140rpx;
  background: #ffffff;
  box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06);
  padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom));
  gap: 18rpx;
}

.auth-page__link {
  display: block;
  width: 100%;
  height: 88rpx;
  min-height: 88rpx;
  border: 0;
  border-radius: 22rpx;
  background: #f1f2f3;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-page__dialog {
  position: fixed;
  inset: 0;
  z-index: 20;
}

.auth-page__mask {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.44);
}

.auth-page__sheet {
  position: absolute;
  right: 24rpx;
  bottom: 24rpx;
  left: 24rpx;
  max-height: calc(100vh - 96rpx);
  overflow: auto;
  padding: 32rpx;
}

.ny-large-text.auth-page {
  gap: 40rpx;
  padding-top: 56rpx;
}
</style>
