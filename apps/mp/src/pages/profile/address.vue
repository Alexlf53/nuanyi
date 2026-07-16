<script setup lang="ts">
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { readPrimaryAddressWithState, savePrimaryAddress } from '@/adapters/address-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { RuntimeStateCopy } from '@/types/models';

const form = reactive({
  addressText: '',
  longitude: '',
  latitude: ''
});
const addressRuntimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载住址',
  description: '正在同步你保存的常用住址，请稍候。'
});
const { largeTextEnabled } = useLargeText();

onLoad(() => {
  void refreshAddressRuntime();
});

async function refreshAddressRuntime() {
  addressRuntimeCopy.value = {
    state: 'loading',
    title: '正在加载住址',
    description: '正在同步你保存的常用住址，请稍候。'
  };

  const result = await readPrimaryAddressWithState();
  if (!result.data) {
    addressRuntimeCopy.value = result.runtimeCopy;
    return;
  }

  form.addressText = result.data.addressText;
  form.longitude = result.data.longitude;
  form.latitude = result.data.latitude;
  addressRuntimeCopy.value = undefined;
}

async function submit() {
  try {
    const saved = await savePrimaryAddress(form);
    form.addressText = saved.addressText;
    form.longitude = saved.longitude;
    form.latitude = saved.latitude;
    uni.showToast({ title: '住址已保存', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : '住址保存失败', icon: 'none' });
  }
}

function retryAddressRuntime() {
  void refreshAddressRuntime();
}
</script>

<template>
  <view class="address-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="addressRuntimeCopy" :copy="addressRuntimeCopy" @action="retryAddressRuntime" />

    <view v-else class="address-page__card ny-card" role="form" aria-label="住址管理表单">
      <text class="address-page__title" aria-label="住址管理">住址管理</text>
      <text class="address-page__desc" aria-label="维护一个常用住址，保存后会重新读取最新地址">维护 1 个常用住址，保存后会重新读取最新地址。</text>

      <label class="address-page__field">
        <text class="address-page__label">省市区和详细地址</text>
        <textarea v-model="form.addressText" class="address-page__textarea" aria-label="省市区和详细地址，最多200个字" placeholder="如：浙江省杭州市上城区某某街道 1 号" auto-height maxlength="200" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">经度</text>
        <input v-model="form.longitude" class="address-page__input" aria-label="经度，可选，如120.1551" placeholder="可选，如 120.1551" maxlength="16" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">纬度</text>
        <input v-model="form.latitude" class="address-page__input" aria-label="纬度，可选，如30.2741" placeholder="可选，如 30.2741" maxlength="16" />
      </label>

      <button class="address-page__submit" aria-label="保存住址并重新读取最新地址" @tap="submit">保存住址</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.address-page {
  min-height: 100vh;
  padding: 24rpx var(--ny-page-padding-x);
  background: var(--ny-color-page-bg);
}

.address-page__card,
.address-page__field {
  display: flex;
  flex-direction: column;
}

.address-page__card {
  gap: 24rpx;
  padding: 32rpx;
}

.address-page__field {
  gap: 12rpx;
}

.address-page__title {
  color: var(--ny-color-text);
  font-size: var(--ny-font-title-size);
  font-weight: 800;
  line-height: 1.2;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.ny-large-text.address-page .address-page__card {
  gap: 32rpx;
  padding: 40rpx 32rpx;
}

.address-page__desc,
.address-page__label {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.address-page__input,
.address-page__textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1rpx solid var(--ny-color-border);
  border-radius: 18rpx;
  background: #ffffff;
  padding: 22rpx 24rpx;
  color: var(--ny-color-text);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
}

.address-page__textarea {
  min-height: 160rpx;
}

.address-page__submit {
  display: flex;
  width: 100%;
  min-height: 88rpx;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 22rpx;
  background: var(--ny-color-primary);
  color: #ffffff;
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
  padding: 24rpx;
}

.address-page__submit::after {
  border: 0;
}

.ny-large-text.address-page .address-page__title {
  font-size: 44rpx;
  line-height: 64rpx;
}

.ny-large-text.address-page .address-page__desc,
.ny-large-text.address-page .address-page__label {
  font-size: 32rpx;
  line-height: 46rpx;
}

.ny-large-text.address-page .address-page__input,
.ny-large-text.address-page .address-page__textarea {
  padding: 26rpx 28rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}

.ny-large-text.address-page .address-page__textarea {
  min-height: 220rpx;
}

.ny-large-text.address-page .address-page__submit {
  min-height: 96rpx;
  border-radius: 28rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}
</style>
