<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ResetPasswordForm from '@/components/ResetPasswordForm.vue';
import { useLargeText } from '@/composables/useLargeText';

const scene = ref<'forgot' | 'reset'>('forgot');
const { largeTextEnabled } = useLargeText();

const title = computed(() => (scene.value === 'reset' ? '重置密码' : '忘记密码'));
const helper = computed(() => (
  scene.value === 'reset'
    ? '登录后按当前账号手机号获取验证码，完成密码重置。'
    : '登录前通过绑定手机号获取验证码，重新设置密码。'
));

onLoad((query) => {
  scene.value = query?.scene === 'reset' ? 'reset' : 'forgot';
});

function handleSuccess() {
  uni.navigateBack();
}
</script>

<template>
  <view class="reset-password-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="reset-password-page__card ny-card">
      <ResetPasswordForm
        :title="title"
        :helper="helper"
        submit-text="确认重置"
        @success="handleSuccess"
        @cancel="handleSuccess"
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
