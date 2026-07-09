<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import SmsCodeInput from '@/components/SmsCodeInput.vue';
import {
  MINIAPP_DEMO_MOBILE,
  getMiniappDemoSmsCode,
  resetMiniappPassword,
  sendMiniappSmsCode
} from '@/adapters/miniapp-session';

const scene = ref<'forgot' | 'reset'>('forgot');
const mobile = ref(MINIAPP_DEMO_MOBILE);
const smsCode = ref('123456');
const captcha = ref('');
const newPassword = ref('');

const title = computed(() => (scene.value === 'reset' ? '重置密码' : '忘记密码'));
const helper = computed(() => (
  scene.value === 'reset'
    ? '登录后按当前账号手机号获取验证码，完成密码重置。'
    : '登录前通过绑定手机号获取验证码，重新设置密码。'
));

onLoad((query) => {
  scene.value = query?.scene === 'reset' ? 'reset' : 'forgot';
});

async function sendCode() {
  try {
    await sendMiniappSmsCode(mobile.value);
    uni.showToast({ title: mobile.value === MINIAPP_DEMO_MOBILE ? `演示验证码：${getMiniappDemoSmsCode()}` : '验证码已发送', icon: 'none' });
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '验证码发送失败', icon: 'none' });
  }
}

async function submitReset() {
  try {
    await resetMiniappPassword({ mobile: mobile.value, smsCode: smsCode.value, newPassword: newPassword.value });
    uni.showToast({ title: '密码已重置', icon: 'none' });
    uni.navigateBack();
  } catch (caught) {
    uni.showToast({ title: caught instanceof Error ? caught.message : '密码重置失败', icon: 'none' });
  }
}
</script>

<template>
  <view class="reset-password-page">
    <view class="reset-password-page__header">
      <text class="reset-password-page__title">{{ title }}</text>
      <text class="reset-password-page__desc">{{ helper }}</text>
    </view>

    <view class="reset-password-page__card ny-card">
      <label class="reset-password-page__field">
        <text class="reset-password-page__label">手机号</text>
        <input v-model="mobile" class="reset-password-page__input" type="number" maxlength="11" placeholder="请输入绑定手机号" />
      </label>

      <view class="reset-password-page__field">
        <text class="reset-password-page__label">验证码</text>
        <SmsCodeInput v-model:code="smsCode" v-model:captcha="captcha" require-captcha @send="sendCode" />
      </view>

      <label class="reset-password-page__field">
        <text class="reset-password-page__label">新密码</text>
        <input v-model="newPassword" class="reset-password-page__input" password placeholder="至少 6 位" />
      </label>

      <button class="reset-password-page__submit" @tap="submitReset">确认重置</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.reset-password-page {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  gap: 28rpx;
  padding: 44rpx var(--ny-page-padding-x);
  background: #f4f5f5;
}

.reset-password-page__header,
.reset-password-page__card,
.reset-password-page__field {
  display: flex;
  flex-direction: column;
}

.reset-password-page__header {
  gap: 12rpx;
}

.reset-password-page__title {
  color: var(--ny-color-text);
  font-size: 44rpx;
  font-weight: 800;
  line-height: 1.2;
}

.reset-password-page__desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.reset-password-page__card {
  gap: 26rpx;
  padding: 32rpx;
}

.reset-password-page__field {
  gap: 12rpx;
}

.reset-password-page__label {
  color: var(--ny-color-text);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

.reset-password-page__input {
  border: 1rpx solid var(--ny-color-border);
  border-radius: 18rpx;
  background: #ffffff;
  padding: 22rpx 24rpx;
  color: var(--ny-color-text);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
}

.reset-password-page__submit {
  border: 0;
  border-radius: 22rpx;
  background: var(--ny-color-primary);
  color: #ffffff;
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
  padding: 24rpx;
}

.reset-password-page__submit::after {
  border: 0;
}
</style>
