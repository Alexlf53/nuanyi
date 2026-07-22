<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import { listMiniappAdministrativeDivisions } from '@/adapters/miniapp-administrative-division-api';
import { useLargeText } from '@/composables/useLargeText';
import { parseCityRouteQuery } from './job-filter-route-query';

const { largeTextEnabled } = useLargeText();
const provinceOptions = ref<AdministrativeDivisionDto[]>([]);
const cityOptions = ref<AdministrativeDivisionDto[]>([]);
const districtOptions = ref<AdministrativeDivisionDto[]>([]);
const selectedProvince = ref<AdministrativeDivisionDto>();
const selectedCity = ref<AdministrativeDivisionDto>();
const selectedDistrict = ref<AdministrativeDivisionDto>();
const state = ref<'loading' | 'ready' | 'error' | 'empty'>('loading');
const errorMessage = ref('');
const initialCity = ref('');

const provinceNames = computed(() => provinceOptions.value.map((item) => item.name));
const cityNames = computed(() => cityOptions.value.map((item) => item.name));
const districtNames = computed(() => districtOptions.value.map((item) => item.name));

onLoad((query) => {
  initialCity.value = parseCityRouteQuery(query?.city);
  void loadProvinces();
});

async function loadProvinces() {
  state.value = 'loading';
  errorMessage.value = '';
  try {
    provinceOptions.value = await listMiniappAdministrativeDivisions();
    state.value = provinceOptions.value.length ? 'ready' : 'empty';
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '行政区加载失败，请重试。';
  }
}

async function selectProvince(event: { detail: { value: number } }) {
  const province = provinceOptions.value[event.detail.value];
  if (!province) return;
  selectedProvince.value = province;
  selectedCity.value = undefined;
  selectedDistrict.value = undefined;
  cityOptions.value = [];
  districtOptions.value = [];
  state.value = 'loading';
  try {
    cityOptions.value = await listMiniappAdministrativeDivisions(province.code);
    state.value = cityOptions.value.length ? 'ready' : 'empty';
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '城市加载失败，请重试。';
  }
}

async function selectCity(event: { detail: { value: number } }) {
  const city = cityOptions.value[event.detail.value];
  if (!city) return;
  selectedCity.value = city;
  selectedDistrict.value = undefined;
  districtOptions.value = [];
  try {
    districtOptions.value = await listMiniappAdministrativeDivisions(city.code);
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '区县加载失败，请重试。';
  }
}

function selectDistrict(event: { detail: { value: number } }) {
  selectedDistrict.value = districtOptions.value[event.detail.value];
}

function applyCity() {
  if (!selectedCity.value) {
    uni.showToast({ title: '请选择城市后再应用', icon: 'none' });
    return;
  }
  uni.$emit('jobs-city-selection-applied', { city: selectedCity.value.name });
  uni.navigateBack();
}

function clearCity() {
  uni.$emit('jobs-city-selection-applied', { city: undefined });
  uni.navigateBack();
}

function goBack() {
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page jobs-city-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="jobs-city-page__header">
      <button class="jobs-city-page__back" aria-label="返回职位首页" @tap="goBack">‹</button>
      <text class="jobs-city-page__title">选择城市</text>
    </view>
    <view class="jobs-city-page__body">
      <text v-if="initialCity" class="jobs-city-page__current">当前城市：{{ initialCity }}</text>
      <view v-if="state === 'loading'" class="jobs-city-page__state" role="status">正在加载行政区</view>
      <view v-else-if="state === 'error'" class="jobs-city-page__state is-error" role="alert">
        <text>{{ errorMessage }}</text>
        <button class="jobs-city-page__retry" aria-label="重试加载行政区" @tap="loadProvinces">重试</button>
      </view>
      <view v-else-if="state === 'empty'" class="jobs-city-page__state" role="status">暂无可用行政区</view>
      <template v-else>
        <picker class="jobs-city-page__picker" :range="provinceNames" aria-label="选择省" @change="selectProvince">
          <text>{{ selectedProvince?.name || '选择省' }}</text>
        </picker>
        <picker class="jobs-city-page__picker" :range="cityNames" :disabled="!selectedProvince" aria-label="选择市" @change="selectCity">
          <text>{{ selectedCity?.name || (selectedProvince ? '选择市' : '请先选择省') }}</text>
        </picker>
        <picker class="jobs-city-page__picker" :range="districtNames" :disabled="!selectedCity" aria-label="选择区县" @change="selectDistrict">
          <text>{{ selectedDistrict?.name || (selectedCity ? '选择区县（可选）' : '请先选择市') }}</text>
        </picker>
        <view class="jobs-city-page__actions">
          <button class="jobs-city-page__secondary" aria-label="取消城市选择" @tap="goBack">取消</button>
          <button class="jobs-city-page__secondary" aria-label="清空工作城市" @tap="clearCity">清空</button>
          <button class="jobs-city-page__primary" :disabled="!selectedCity" aria-label="应用工作城市" @tap="applyCity">应用城市</button>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-city-page { min-height: 100vh; background: var(--ny-color-page-bg); }
.jobs-city-page__header { display: flex; align-items: center; gap: 18rpx; padding: 22rpx var(--ny-page-padding-x) 14rpx; background: var(--ny-color-card-bg); }
.jobs-city-page__back { width: 72rpx; min-height: 72rpx; border: 0; background: transparent; color: var(--ny-color-title); font-size: 48rpx; padding: 0; }
.jobs-city-page__title { color: var(--ny-color-title); font-size: var(--ny-font-title-size); font-weight: 800; line-height: var(--ny-font-title-line); }
.jobs-city-page__body { display: flex; flex-direction: column; gap: 18rpx; padding: 24rpx var(--ny-page-padding-x); }
.jobs-city-page__current, .jobs-city-page__state { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); }
.jobs-city-page__state { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; }
.jobs-city-page__state.is-error { color: var(--ny-color-danger); }
.jobs-city-page__retry, .jobs-city-page__secondary, .jobs-city-page__primary { min-height: 68rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 22rpx; font-size: var(--ny-font-assist-size); font-weight: 700; line-height: var(--ny-font-assist-line); }
.jobs-city-page__retry, .jobs-city-page__secondary { background: var(--ny-color-filter-bg); color: var(--ny-color-primary); }
.jobs-city-page__primary { background: var(--ny-color-primary); color: #fff; }
.jobs-city-page__picker { display: flex; height: 84rpx; align-items: center; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: var(--ny-color-card-bg); color: var(--ny-color-title); padding: 0 22rpx; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); }
.jobs-city-page__actions { display: flex; justify-content: flex-end; gap: 14rpx; margin-top: 10rpx; }
:global(.ny-large-text.jobs-city-page) .jobs-city-page__title { font-size: 40rpx; line-height: 56rpx; }
:global(.ny-large-text.jobs-city-page) .jobs-city-page__picker { height: 96rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
