<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { readPrimaryAddressWithState, savePrimaryAddress } from '@/adapters/address-adapter';
import { takePendingAddressRegionSelection } from '@/adapters/address-region-selection';
import { useLargeText } from '@/composables/useLargeText';
import type { RuntimeStateCopy } from '@/types/models';

const form = reactive({
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  summaryAddress: '',
  longitude: '',
  latitude: ''
});
const addressRuntimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载住址',
  description: '正在同步你保存的常用住址，请稍候。'
});
const { largeTextEnabled } = useLargeText();
const regionLabel = computed(() => {
  const value = [form.province, form.city, form.district].filter(Boolean).join(' / ');
  return value || '请选择省、市、区县';
});

onLoad(() => {
  void refreshAddressRuntime();
});

onShow(() => {
  const selection = takePendingAddressRegionSelection();
  if (selection) {
    handleRegionSelection(selection);
  }
});

function handleRegionSelection(data: { province: string; city: string; district: string }) {
  form.province = data.province;
  form.city = data.city;
  form.district = data.district;
  form.longitude = '';
  form.latitude = '';
}

function openRegionPicker() {
  uni.navigateTo({ url: '/subpackages/job/city?target=address' });
}

async function refreshAddressRuntime() {
  addressRuntimeCopy.value = {
    state: 'loading',
    title: '正在加载住址',
    description: '正在同步你保存的常用住址，请稍候。'
  };

  const result = await readPrimaryAddressWithState();
  if (result.source === 'error') {
    addressRuntimeCopy.value = result.runtimeCopy;
    return;
  }

  if (result.source === 'empty') {
    form.province = '';
    form.city = '';
    form.district = '';
    form.detailAddress = '';
    form.summaryAddress = '';
    form.longitude = '';
    form.latitude = '';
    addressRuntimeCopy.value = undefined;
    return;
  }

  form.province = result.data.province;
  form.city = result.data.city;
  form.district = result.data.district;
  form.detailAddress = result.data.detailAddress;
  form.summaryAddress = result.data.summaryAddress;
  form.longitude = result.data.longitude;
  form.latitude = result.data.latitude;
  addressRuntimeCopy.value = undefined;
}

async function submit() {
  try {
    const saved = await savePrimaryAddress(form);
    form.province = saved.province;
    form.city = saved.city;
    form.district = saved.district;
    form.detailAddress = saved.detailAddress;
    form.summaryAddress = saved.summaryAddress;
    form.longitude = saved.longitude;
    form.latitude = saved.latitude;
    uni.$emit('profile-overview-changed');
    uni.$emit('jobs-address-updated');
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

    <view v-else class="address-page__card ny-card" role="form" aria-label="住址管理表单，选择所在地区并填写详细地址">
      <text class="address-page__title" aria-label="住址管理">住址管理</text>
      <view class="address-page__field">
        <text class="address-page__label">所在地区</text>
        <button class="address-page__region-picker" aria-label="选择省、市、区县" @tap="openRegionPicker">
          <text :class="{ 'is-placeholder': !form.province || !form.city || !form.district }">{{ regionLabel }}</text>
          <text class="address-page__region-caret" aria-hidden="true" />
        </button>
      </view>

      <view class="address-page__field">
        <text class="address-page__label">详细地址</text>
        <input v-model="form.detailAddress" class="address-page__detail-input" aria-label="详细地址，结构化住址第4项，必填，最多200个字" placeholder="如：文三路 1 号某单元 502 室" maxlength="200" confirm-type="done" />
      </view>
    </view>
    <BottomActionBar v-if="!addressRuntimeCopy" aria-label="住址管理操作" primary-text="保存住址" @primary="submit" />
  </view>
</template>

<style scoped lang="scss">
.address-page {
  min-height: 100vh;
  padding: 24rpx var(--ny-page-padding-x) calc(160rpx + env(safe-area-inset-bottom));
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

.address-page__label {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.address-page__detail-input,
.address-page__region-picker {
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

.address-page__region-picker {
  display: flex;
  width: 100%;
  min-height: 80rpx;
  align-items: center;
  justify-content: space-between;
  text-align: left;
}

.address-page__region-picker::after {
  border: 0;
}

.address-page__region-picker .is-placeholder {
  color: var(--ny-color-text-muted);
}

.address-page__region-caret {
  width: 14rpx;
  height: 14rpx;
  border-right: 2rpx solid var(--ny-color-text-muted);
  border-bottom: 2rpx solid var(--ny-color-text-muted);
  transform: rotate(-45deg);
}

.address-page__detail-input {
  height: 88rpx;
  min-height: 88rpx;
  padding: 0 24rpx;
  line-height: 40rpx;
}

.ny-large-text.address-page .address-page__title {
  font-size: 44rpx;
  line-height: 64rpx;
}

.ny-large-text.address-page .address-page__label {
  font-size: 32rpx;
  line-height: 46rpx;
}

.ny-large-text.address-page .address-page__detail-input,
.ny-large-text.address-page .address-page__region-picker {
  padding: 26rpx 28rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}

.ny-large-text.address-page .address-page__detail-input {
  height: 104rpx;
  min-height: 104rpx;
  padding: 0 28rpx;
}

</style>
