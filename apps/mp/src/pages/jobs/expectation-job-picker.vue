<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { searchMiniappStandardJobs } from '@/adapters/miniapp-standard-job-catalog-api';
import { useLargeText } from '@/composables/useLargeText';

const { largeTextEnabled } = useLargeText();
const keyword = ref('');
const state = ref<'idle' | 'loading' | 'error' | 'empty' | 'ready'>('idle');
const errorMessage = ref('');
const options = ref<Array<{ code: string; name: string; category: string }>>([]);

onLoad((query) => {
  keyword.value = typeof query?.keyword === 'string' ? query.keyword : '';
  if (keyword.value) {
    void search();
  }
});

async function search() {
  const normalizedKeyword = keyword.value.trim();
  if (!normalizedKeyword) {
    options.value = [];
    state.value = 'idle';
    return;
  }

  state.value = 'loading';
  errorMessage.value = '';
  try {
    options.value = await searchMiniappStandardJobs(normalizedKeyword);
    state.value = options.value.length ? 'ready' : 'empty';
  } catch (error) {
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位库加载失败，请重试。';
  }
}

function selectJob(item: { code: string; name: string }) {
  uni.$emit('job-expectation-standard-job-selection-applied', item);
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page expectation-job-picker" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="expectation-job-picker__search">
      <input v-model="keyword" class="expectation-job-picker__input" placeholder="输入职位名称搜索" confirm-type="search" @confirm="search" />
      <button class="expectation-job-picker__button" @tap="search">搜索</button>
    </view>
    <view v-if="state === 'loading'" class="expectation-job-picker__state" role="status">正在搜索职位</view>
    <view v-else-if="state === 'error'" class="expectation-job-picker__state is-error" role="alert">
      <text>{{ errorMessage }}</text>
      <button class="expectation-job-picker__retry" @tap="search">重试</button>
    </view>
    <view v-else-if="state === 'empty'" class="expectation-job-picker__state" role="status">没有匹配的标准职位</view>
    <view v-else-if="state === 'idle'" class="expectation-job-picker__state">输入职位名称后搜索</view>
    <view v-else class="expectation-job-picker__list" role="list" aria-label="标准职位搜索结果">
      <view v-for="item in options" :key="item.code" class="expectation-job-picker__item" role="button" tabindex="0" :aria-label="`选择${item.name}`" @tap="selectJob(item)">
        <text class="expectation-job-picker__name">{{ item.name }}</text>
        <text class="expectation-job-picker__category">{{ item.category }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.expectation-job-picker { min-height: 100vh; padding: 24rpx var(--ny-page-padding-x); background: var(--ny-color-page-bg); }
.expectation-job-picker__search { display: flex; gap: 16rpx; }
.expectation-job-picker__input { min-width: 0; height: 80rpx; flex: 1; box-sizing: border-box; padding: 0 22rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: #fff; color: var(--ny-color-text-strong); font-size: 30rpx; }
.expectation-job-picker__button, .expectation-job-picker__retry { display: inline-flex; min-height: 80rpx; align-items: center; justify-content: center; border: 0; border-radius: var(--ny-radius-control); background: var(--ny-color-primary); color: #fff; font-size: 28rpx; font-weight: 700; }
.expectation-job-picker__button { min-width: 128rpx; }
.expectation-job-picker__state { display: flex; min-height: 160rpx; align-items: center; justify-content: center; gap: 16rpx; color: var(--ny-color-text-muted); font-size: 28rpx; }
.expectation-job-picker__state.is-error { color: var(--ny-color-danger); }
.expectation-job-picker__retry { min-height: 64rpx; padding: 0 24rpx; }
.expectation-job-picker__list { display: flex; margin-top: 20rpx; flex-direction: column; gap: 16rpx; }
.expectation-job-picker__item { display: flex; min-height: 104rpx; align-items: center; justify-content: space-between; gap: 16rpx; box-sizing: border-box; padding: 20rpx 24rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: #fff; }
.expectation-job-picker__name { color: var(--ny-color-text-strong); font-size: 30rpx; font-weight: 700; }
.expectation-job-picker__category { color: var(--ny-color-text-muted); font-size: 26rpx; }
</style>
