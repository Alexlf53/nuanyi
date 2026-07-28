<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import BottomActionBar from '@/components/BottomActionBar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { readPrimaryAddressWithState, savePrimaryAddress } from '@/adapters/address-adapter';
import { listMiniappAdministrativeDivisions } from '@/adapters/miniapp-administrative-division-api';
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
const regionOptions = ref<AdministrativeDivisionDto[][]>([[], [], []]);
const regionIndexes = ref([0, 0, 0]);
const regionPickerLoading = ref(false);
const regionLabel = computed(() => {
  const value = [form.province, form.city, form.district].filter(Boolean).join(' / ');
  return value || '请选择省、市、区县';
});

onLoad(() => {
  void refreshAddressRuntime();
  void loadRegionOptions();
});

async function loadRegionOptions() {
  regionPickerLoading.value = true;
  try {
    const provinces = await listMiniappAdministrativeDivisions();
    const cities = await listMiniappAdministrativeDivisions(provinces[0]!.code);
    const districts = await listMiniappAdministrativeDivisions(cities[0]!.code);
    regionOptions.value = [provinces, cities, districts];
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : '行政区划加载失败', icon: 'none' });
  } finally {
    regionPickerLoading.value = false;
  }
}

async function handleRegionColumnChange(event: { detail: { column: number; value: number } }) {
  const { column, value } = event.detail;
  const nextIndexes = [...regionIndexes.value];
  nextIndexes[column] = value;

  if (column === 0) {
    const cities = await listMiniappAdministrativeDivisions(regionOptions.value[0][value]!.code);
    const districts = await listMiniappAdministrativeDivisions(cities[0]!.code);
    regionOptions.value = [regionOptions.value[0], cities, districts];
    regionIndexes.value = [value, 0, 0];
    return;
  }

  if (column === 1) {
    const districts = await listMiniappAdministrativeDivisions(regionOptions.value[1][value]!.code);
    regionOptions.value = [regionOptions.value[0], regionOptions.value[1], districts];
    regionIndexes.value = [nextIndexes[0], value, 0];
    return;
  }

  regionIndexes.value = nextIndexes;
}

function applyRegionSelection(event: { detail: { value: number[] } }) {
  const [provinceIndex, cityIndex, districtIndex] = event.detail.value;
  const province = regionOptions.value[0][provinceIndex]!;
  const city = regionOptions.value[1][cityIndex]!;
  const district = regionOptions.value[2][districtIndex]!;
  form.province = province.name;
  form.city = city.name;
  form.district = district.name;
  form.longitude = '';
  form.latitude = '';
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
    uni.navigateBack();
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
        <picker
          class="address-page__region-picker"
          mode="multiSelector"
          :disabled="regionPickerLoading"
          :range="regionOptions"
          range-key="name"
          :value="regionIndexes"
          @change="applyRegionSelection"
          @columnchange="handleRegionColumnChange"
        >
          <view class="address-page__region-picker-content">
            <text :class="{ 'is-placeholder': !form.province || !form.city || !form.district }">{{ regionPickerLoading ? '正在加载省、市、区县' : regionLabel }}</text>
            <text class="address-page__region-caret" aria-hidden="true" />
          </view>
        </picker>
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
.address-page__region-picker-content {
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
  width: 100%;
}

.address-page__region-picker-content {
  display: flex;
  min-height: 80rpx;
  align-items: center;
  justify-content: space-between;
  text-align: left;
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
.ny-large-text.address-page .address-page__region-picker-content {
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
