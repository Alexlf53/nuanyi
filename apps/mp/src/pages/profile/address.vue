<script setup lang="ts">
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { readPrimaryAddressWithState, savePrimaryAddress } from '@/adapters/address-adapter';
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
const addressEmptyNotice = ref('');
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
  addressEmptyNotice.value = '';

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
    addressEmptyNotice.value = '暂未保存住址，请填写省、市、区县和详细地址后保存。';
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

    <view v-else class="address-page__card ny-card" role="form" aria-label="住址管理表单，依次填写省、市、区县和详细地址">
      <text class="address-page__title" aria-label="住址管理">住址管理</text>
      <text class="address-page__desc" aria-label="省、市、区县和详细地址共同组成汇总地址，保存后会重新读取最新地址">省、市、区县和详细地址共同组成汇总地址，保存后会重新读取最新地址。</text>
      <text v-if="addressEmptyNotice" class="address-page__notice" role="status" aria-label="当前未保存住址">{{ addressEmptyNotice }}</text>

      <label class="address-page__field">
        <text class="address-page__label">省</text>
        <input v-model="form.province" class="address-page__input" aria-label="省，结构化住址第1项，必填，最多32个字" placeholder="如：浙江省" maxlength="32" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">市</text>
        <input v-model="form.city" class="address-page__input" aria-label="市，结构化住址第2项，必填，最多32个字" placeholder="如：杭州市" maxlength="32" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">区县</text>
        <input v-model="form.district" class="address-page__input" aria-label="区县，结构化住址第3项，必填，最多32个字" placeholder="如：西湖区" maxlength="32" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">详细地址</text>
        <textarea v-model="form.detailAddress" class="address-page__textarea" aria-label="详细地址，结构化住址第4项，必填，最多200个字" placeholder="如：文三路 1 号某单元 502 室" auto-height maxlength="200" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">汇总地址</text>
        <textarea :value="form.summaryAddress || '保存后会生成汇总地址'" class="address-page__textarea address-page__textarea--summary" aria-label="汇总地址，保存后会按省市区县和详细地址生成" auto-height disabled />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">经度</text>
        <input v-model="form.longitude" class="address-page__input" aria-label="经度，可选，如120.1551" placeholder="可选，如 120.1551" maxlength="16" />
      </label>

      <label class="address-page__field">
        <text class="address-page__label">纬度</text>
        <input v-model="form.latitude" class="address-page__input" aria-label="纬度，可选，如30.2741" placeholder="可选，如 30.2741" maxlength="16" />
      </label>

      <button class="address-page__submit" aria-label="保存结构化住址并重新读取最新地址" @tap="submit">保存住址</button>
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
.address-page__label,
.address-page__notice {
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

.address-page__textarea--summary {
  color: var(--ny-color-text-secondary);
  opacity: 1;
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
