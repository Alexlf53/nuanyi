<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import { listMiniappAdministrativeDivisions } from '@/adapters/miniapp-administrative-division-api';
import { savePendingAddressRegionSelection } from '@/adapters/address-region-selection';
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
const initialProvinceCode = ref('');
const initialCityCode = ref('');
const selectionTarget = ref<'jobs' | 'address' | 'expectation'>('jobs');

onLoad((query) => {
  initialCity.value = parseCityRouteQuery(query?.city);
  initialProvinceCode.value = parseCityRouteQuery(query?.provinceCode);
  initialCityCode.value = parseCityRouteQuery(query?.cityCode);
  selectionTarget.value = query?.target === 'address' ? 'address' : query?.target === 'expectation' ? 'expectation' : 'jobs';
  void loadProvinces();
});

async function loadProvinces() {
  state.value = 'loading';
  errorMessage.value = '';
  try {
    provinceOptions.value = await listMiniappAdministrativeDivisions();
    state.value = provinceOptions.value.length ? 'ready' : 'empty';
    if (selectionTarget.value === 'expectation' && initialProvinceCode.value && initialCityCode.value) {
      await selectProvince(initialProvinceCode.value, initialCityCode.value);
    }
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '行政区加载失败，请重试。';
  }
}

async function selectProvince(code: string, cityCodeToRestore?: string) {
  const province = provinceOptions.value.find((item) => item.code === code);
  if (!province) return;
  selectedProvince.value = province;
  selectedCity.value = undefined;
  selectedDistrict.value = undefined;
  cityOptions.value = [];
  districtOptions.value = [];
  state.value = 'ready';
  try {
    cityOptions.value = await listMiniappAdministrativeDivisions(province.code);
    state.value = cityOptions.value.length ? 'ready' : 'empty';
    if (cityCodeToRestore) {
      selectedCity.value = cityOptions.value.find((item) => item.code === cityCodeToRestore);
    }
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '城市加载失败，请重试。';
  }
}

async function selectCity(code: string) {
  const city = cityOptions.value.find((item) => item.code === code);
  if (!city) return;
  selectedCity.value = city;
  selectedDistrict.value = undefined;
  districtOptions.value = [];
  if (selectionTarget.value === 'expectation') {
    state.value = 'ready';
    return;
  }

  try {
    districtOptions.value = await listMiniappAdministrativeDivisions(city.code);
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '区县加载失败，请重试。';
  }
}

function selectDistrict(code: string) {
  selectedDistrict.value = districtOptions.value.find((item) => item.code === code);
}

function applyCity() {
  if (!selectedCity.value) {
    uni.showToast({ title: '请选择城市后再应用', icon: 'none' });
    return;
  }

  if (selectionTarget.value === 'address') {
    if (!selectedDistrict.value) {
      uni.showToast({ title: '请选择区县后再确认', icon: 'none' });
      return;
    }
    savePendingAddressRegionSelection({
      province: selectedProvince.value?.name || '',
      city: selectedCity.value.name,
      district: selectedDistrict.value.name
    });
    uni.navigateBack();
    return;
  }

  if (selectionTarget.value === 'expectation') {
    uni.$emit('job-expectation-city-selection-applied', {
      provinceCode: selectedProvince.value?.code ?? '',
      provinceName: selectedProvince.value?.name ?? '',
      cityCode: selectedCity.value.code,
      cityName: selectedCity.value.name,
    });
    uni.navigateBack();
    return;
  }

  uni.$emit('jobs-city-selection-applied', { city: selectedCity.value.name });
  uni.navigateBack();
}

function clearCity() {
  selectedProvince.value = undefined;
  selectedCity.value = undefined;
  selectedDistrict.value = undefined;
  cityOptions.value = [];
  districtOptions.value = [];
  state.value = provinceOptions.value.length ? 'ready' : 'empty';
}

</script>

<template>
  <view class="ny-page jobs-city-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="jobs-city-page__body">
      <text v-if="initialCity" class="jobs-city-page__current">当前城市：{{ initialCity }}</text>
      <view v-if="state === 'loading'" class="jobs-city-page__state" role="status">正在加载行政区</view>
      <view v-else-if="state === 'error'" class="jobs-city-page__state is-error" role="alert">
        <text>{{ errorMessage }}</text>
        <button class="jobs-city-page__retry" aria-label="重试加载行政区" @tap="loadProvinces">重试</button>
      </view>
      <view v-else-if="state === 'empty'" class="jobs-city-page__state" role="status">暂无可用行政区</view>
      <template v-else>
        <view class="jobs-city-page__columns" :class="{ 'is-city-only': selectionTarget === 'expectation' }" role="group" aria-label="省市区县选择">
          <scroll-view class="jobs-city-page__column" scroll-y aria-label="省" role="list">
            <view v-for="item in provinceOptions" :key="item.code" class="jobs-city-page__option" :class="{ 'is-active': selectedProvince?.code === item.code }" role="listitem" @tap="selectProvince(item.code)">{{ item.name }}</view>
            <view class="jobs-city-page__scroll-spacer" aria-hidden="true"></view>
          </scroll-view>
          <scroll-view class="jobs-city-page__column" scroll-y aria-label="市" role="list">
            <view v-if="!selectedProvince" class="jobs-city-page__placeholder">请选择省</view>
            <view v-else v-for="item in cityOptions" :key="item.code" class="jobs-city-page__option" :class="{ 'is-active': selectedCity?.code === item.code }" role="listitem" @tap="selectCity(item.code)">{{ item.name }}</view>
            <view class="jobs-city-page__scroll-spacer" aria-hidden="true"></view>
          </scroll-view>
          <scroll-view v-if="selectionTarget !== 'expectation'" class="jobs-city-page__column" scroll-y aria-label="区县" role="list">
            <view v-if="!selectedCity" class="jobs-city-page__placeholder">请选择市</view>
            <view v-else-if="!districtOptions.length" class="jobs-city-page__placeholder">暂无区县</view>
            <view v-else v-for="item in districtOptions" :key="item.code" class="jobs-city-page__option" :class="{ 'is-active': selectedDistrict?.code === item.code }" role="listitem" @tap="selectDistrict(item.code)">{{ item.name }}</view>
            <view class="jobs-city-page__scroll-spacer" aria-hidden="true"></view>
          </scroll-view>
        </view>
        <view class="jobs-city-page__actions">
          <button class="jobs-city-page__secondary" aria-label="清空工作城市" @tap="clearCity">清空</button>
          <button class="jobs-city-page__primary" :aria-disabled="!selectedCity" aria-label="确认工作城市" @tap="applyCity">确认</button>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-city-page { display: flex; height: 100vh; flex-direction: column; background: var(--ny-color-page-bg); padding-bottom: 0 !important; }
.jobs-city-page__body { display: flex; min-height: 0; flex: 1; flex-direction: column; gap: 18rpx; box-sizing: border-box; padding: 24rpx var(--ny-page-padding-x) 0; }
.jobs-city-page__current, .jobs-city-page__state { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); }
.jobs-city-page__state { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; }
.jobs-city-page__state.is-error { color: var(--ny-color-danger); }
.jobs-city-page__retry, .jobs-city-page__secondary, .jobs-city-page__primary { min-height: 68rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 22rpx; font-size: var(--ny-font-assist-size); font-weight: 700; line-height: var(--ny-font-assist-line); }
.jobs-city-page__retry, .jobs-city-page__secondary { background: var(--ny-color-filter-bg); color: var(--ny-color-primary); }
.jobs-city-page__primary { background: var(--ny-color-primary); color: #fff; }
.jobs-city-page__columns { display: grid; min-width: 0; min-height: 0; height: auto; flex: 1 1 auto; grid-template-columns: repeat(3, minmax(0, 1fr)); overflow: hidden; border-top: 1rpx solid var(--ny-color-border); border-bottom: 1rpx solid var(--ny-color-border); background: var(--ny-color-card-bg); }
.jobs-city-page__columns.is-city-only { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.jobs-city-page__column { min-width: 0; min-height: 0; height: 100%; overflow-y: scroll; background: var(--ny-color-card-bg); }
.jobs-city-page__column + .jobs-city-page__column { border-left: 1rpx solid var(--ny-color-border); }
.jobs-city-page__scroll-spacer { height: 240rpx; flex: none; }
.jobs-city-page__option, .jobs-city-page__placeholder { display: flex; min-height: 84rpx; align-items: center; padding: 0 18rpx; color: var(--ny-color-title); font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); }
.jobs-city-page__option.is-active { background: var(--ny-color-filter-bg); color: var(--ny-color-primary); font-weight: 800; }
.jobs-city-page__placeholder { color: var(--ny-color-text-muted); font-size: var(--ny-font-assist-size); }
.jobs-city-page__actions { position: fixed; z-index: 20; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: stretch; gap: 18rpx; min-height: 116rpx; background: var(--ny-color-card-bg); box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06); padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom)); }
.jobs-city-page__secondary, .jobs-city-page__primary { display: inline-flex; align-items: center; justify-content: center; min-width: 220rpx; min-height: 72rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 28rpx; font-size: var(--ny-font-secondary-size); font-weight: 800; line-height: var(--ny-font-secondary-line); }
.jobs-city-page__secondary { flex: 0 0 30%; background: #f1f2f3; color: #8a8f98; }
.jobs-city-page__primary { flex: 1; background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.jobs-city-page) .jobs-city-page__option { min-height: 96rpx; font-size: 32rpx; line-height: 48rpx; }
:global(.ny-large-text.jobs-city-page) .jobs-city-page__secondary,
:global(.ny-large-text.jobs-city-page) .jobs-city-page__primary { min-height: 88rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
