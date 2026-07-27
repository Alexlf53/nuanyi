<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';
import { buildStandardJobCatalogQuery, listStandardJobCatalogCategories, toStandardJobSelection } from '@/adapters/miniapp-standard-job-catalog-browser';
import { listMiniappStandardJobs } from '@/adapters/miniapp-standard-job-catalog-api';
import { useLargeText } from '@/composables/useLargeText';

const { largeTextEnabled } = useLargeText();
const keyword = ref('');
const selectedCategory = ref('');
const categories = ref<string[]>([]);
const items = ref<StandardJobCatalogItemDto[]>([]);
const state = ref<'loading' | 'ready' | 'error' | 'empty'>('loading');
const errorMessage = ref('');
const requestVersion = ref(0);

const browsing = computed(() => !keyword.value.trim());
const sectionTitle = computed(() => browsing.value ? selectedCategory.value : '搜索结果');

onLoad(() => {
  void loadCatalog();
});

async function loadCatalog() {
  const version = ++requestVersion.value;
  state.value = 'loading';
  errorMessage.value = '';
  try {
    const catalog = await listMiniappStandardJobs();
    if (version !== requestVersion.value || !browsing.value) return;

    categories.value = listStandardJobCatalogCategories(catalog);
    if (!categories.value.length) {
      items.value = [];
      state.value = 'empty';
      return;
    }

    if (!categories.value.includes(selectedCategory.value)) {
      selectedCategory.value = categories.value[0] ?? '';
    }
    await loadCategory(selectedCategory.value, version);
  } catch (error) {
    if (version !== requestVersion.value || !browsing.value) return;
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位库加载失败，请重试。';
  }
}

async function loadCategory(category: string, catalogVersion?: number) {
  const version = catalogVersion ?? ++requestVersion.value;
  selectedCategory.value = category;
  state.value = 'loading';
  errorMessage.value = '';
  try {
    const result = await listMiniappStandardJobs(buildStandardJobCatalogQuery('', category));
    if (version !== requestVersion.value || !browsing.value || selectedCategory.value !== category) return;
    items.value = result;
    state.value = result.length ? 'ready' : 'empty';
  } catch (error) {
    if (version !== requestVersion.value || !browsing.value || selectedCategory.value !== category) return;
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位库加载失败，请重试。';
  }
}

async function searchByKeyword() {
  const normalizedKeyword = keyword.value.trim();
  if (!normalizedKeyword) {
    await loadCategory(selectedCategory.value);
    return;
  }

  const version = ++requestVersion.value;
  state.value = 'loading';
  errorMessage.value = '';
  try {
    const result = await listMiniappStandardJobs(buildStandardJobCatalogQuery(normalizedKeyword, selectedCategory.value));
    if (version !== requestVersion.value || browsing.value) return;
    items.value = result;
    state.value = result.length ? 'ready' : 'empty';
  } catch (error) {
    if (version !== requestVersion.value || browsing.value) return;
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位搜索失败，请重试。';
  }
}

function retry() {
  if (browsing.value) {
    void loadCategory(selectedCategory.value);
    return;
  }
  void searchByKeyword();
}

function selectJob(item: StandardJobCatalogItemDto) {
  uni.$emit('job-expectation-standard-job-selection-applied', toStandardJobSelection(item));
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page expectation-job-picker" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="expectation-job-picker__search">
      <input v-model="keyword" class="expectation-job-picker__input" placeholder="搜索职位名称" confirm-type="search" aria-label="搜索标准职位" @input="searchByKeyword" @confirm="searchByKeyword" />
    </view>

    <view class="expectation-job-picker__body">
      <scroll-view v-if="browsing && categories.length" class="expectation-job-picker__categories" scroll-y role="tablist" aria-label="职位分类">
        <view v-for="category in categories" :key="category" class="expectation-job-picker__category" :class="{ 'is-active': selectedCategory === category }" role="tab" :aria-selected="selectedCategory === category" @tap="loadCategory(category)">{{ category }}</view>
      </scroll-view>

      <view class="expectation-job-picker__content">
        <view v-if="state === 'loading'" class="expectation-job-picker__state" role="status">正在加载职位</view>
        <view v-else-if="state === 'error'" class="expectation-job-picker__state is-error" role="alert">
          <text>{{ errorMessage }}</text>
          <button class="expectation-job-picker__retry" @tap="retry">重试</button>
        </view>
        <view v-else-if="state === 'empty'" class="expectation-job-picker__state" role="status">{{ browsing ? '当前分类暂无职位' : '没有匹配的标准职位' }}</view>
        <template v-else>
          <text class="expectation-job-picker__title">{{ sectionTitle }}</text>
          <scroll-view class="expectation-job-picker__list" scroll-y role="list" :aria-label="browsing ? `${selectedCategory}职位` : '标准职位搜索结果'">
            <view v-for="item in items" :key="item.code" class="expectation-job-picker__item" role="button" tabindex="0" :aria-label="`选择${item.name}，分类${item.category}`" @tap="selectJob(item)">
              <text class="expectation-job-picker__name">{{ item.name }}</text>
              <text v-if="!browsing" class="expectation-job-picker__path">{{ item.category }}</text>
            </view>
          </scroll-view>
        </template>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.expectation-job-picker { display: flex; height: 100vh; flex-direction: column; padding: 20rpx var(--ny-page-padding-x) 0; box-sizing: border-box; background: var(--ny-color-page-bg); }
.expectation-job-picker__search { flex: none; }
.expectation-job-picker__input { width: 100%; height: 80rpx; box-sizing: border-box; padding: 0 24rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: #fff; color: var(--ny-color-text-strong); font-size: 30rpx; }
.expectation-job-picker__body { display: flex; min-height: 0; flex: 1; margin-top: 20rpx; border-top: 1rpx solid var(--ny-color-border); background: var(--ny-color-card-bg); }
.expectation-job-picker__categories { width: 174rpx; flex: none; background: var(--ny-color-filter-bg); }
.expectation-job-picker__category { display: flex; min-height: 92rpx; align-items: center; box-sizing: border-box; padding: 0 20rpx; color: var(--ny-color-text-secondary); font-size: 28rpx; line-height: 1.35; }
.expectation-job-picker__category.is-active { background: #fff; color: var(--ny-color-primary); font-weight: 800; }
.expectation-job-picker__content { display: flex; min-width: 0; flex: 1; flex-direction: column; padding: 24rpx; }
.expectation-job-picker__title { flex: none; margin-bottom: 18rpx; color: var(--ny-color-text-strong); font-size: 30rpx; font-weight: 800; }
.expectation-job-picker__state { display: flex; min-height: 180rpx; flex: 1; align-items: center; justify-content: center; gap: 16rpx; color: var(--ny-color-text-muted); font-size: 28rpx; text-align: center; }
.expectation-job-picker__state.is-error { color: var(--ny-color-danger); }
.expectation-job-picker__retry { min-height: 64rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 24rpx; background: var(--ny-color-filter-bg); color: var(--ny-color-primary); font-size: 26rpx; font-weight: 700; }
.expectation-job-picker__list { min-height: 0; flex: 1; }
.expectation-job-picker__item { display: flex; min-height: 92rpx; align-items: center; justify-content: space-between; gap: 12rpx; border-bottom: 1rpx solid var(--ny-color-border); }
.expectation-job-picker__name { min-width: 0; color: var(--ny-color-text-strong); font-size: 29rpx; font-weight: 700; }
.expectation-job-picker__path { flex: none; color: var(--ny-color-text-muted); font-size: 24rpx; }
:global(.ny-large-text.expectation-job-picker) .expectation-job-picker__category,
:global(.ny-large-text.expectation-job-picker) .expectation-job-picker__item { min-height: 112rpx; font-size: 32rpx; }
</style>
