<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ResetPasswordForm from '@/components/ResetPasswordForm.vue';
import { useLargeText } from '@/composables/useLargeText';
import { clearMiniappSession, readMiniappSessionMobile } from '@/adapters/miniapp-session';

const scene = ref<'forgot' | 'reset'>('forgot');
const { largeTextEnabled } = useLargeText();

const title = computed(() => (scene.value === 'reset' ? '修改密码' : '忘记密码'));
const helper = computed(() => (
  scene.value === 'reset'
    ? '输入新密码后，当前登录状态会失效，请重新登录。'
    : '登录前通过绑定手机号获取验证码，重新设置密码。'
));
const mobile = ref('');

onLoad((query) => {
  scene.value = query?.scene === 'reset' ? 'reset' : 'forgot';
  mobile.value = readMiniappSessionMobile() ?? '';
});

function handleSuccess() {
  clearMiniappSession();
  uni.showToast({ title: scene.value === 'reset' ? '密码已修改，请重新登录' : '密码已重置，请重新登录', icon: 'none' });
  setTimeout(() => uni.reLaunch({ url: '/pages/auth/login' }), 300);
}

function handleCancel() {
  uni.navigateBack();
}
</script>

<template>
  <view class="reset-password-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="reset-password-page__card ny-card">
      <ResetPasswordForm
        :title="title"
        :helper="helper"
        :mobile="mobile"
        :current-session="scene === 'reset'"
        submit-text="确认重置"
        @success="handleSuccess"
        @cancel="handleCancel"
      />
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
  padding-bottom: 180rpx;
  background: #f4f5f5;
}

.reset-password-page__card {
  padding: 32rpx;
}
</style>
