<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { JobCatalogLeafSearchItemDto, JobCatalogTreeDto } from '@nuanyi/shared-kernel';
import {
  buildMiniappJobCatalogLeavesQuery,
  createInitialJobCatalogBrowseSelection,
  getJobCatalogLeaves,
  toJobCatalogLeafSelection,
  type JobCatalogBrowseSelection,
} from '@/adapters/miniapp-job-catalog-browser';
import { fetchMiniappJobCatalogTree, searchMiniappJobCatalogLeaves } from '@/adapters/miniapp-job-catalog-api';
import { useLargeText } from '@/composables/useLargeText';

const { largeTextEnabled } = useLargeText();
const keyword = ref('');
const tree = ref<JobCatalogTreeDto>();
const selection = ref<JobCatalogBrowseSelection>();
const searchItems = ref<JobCatalogLeafSearchItemDto[]>([]);
const state = ref<'loading' | 'ready' | 'error' | 'empty'>('loading');
const errorMessage = ref('');
const requestVersion = ref(0);

const browsing = computed(() => !keyword.value.trim());
const level1Categories = computed(() => tree.value?.categories ?? []);
const level2Categories = computed(() => tree.value?.categories.find((item) => item.name === selection.value?.level1Name)?.categories ?? []);
const browseLeaves = computed(() => tree.value && selection.value ? getJobCatalogLeaves(tree.value, selection.value) : []);

onLoad(() => {
  void loadTree();
});

async function loadTree() {
  const version = ++requestVersion.value;
  state.value = 'loading';
  errorMessage.value = '';
  try {
    const result = await fetchMiniappJobCatalogTree();
    if (version !== requestVersion.value || !browsing.value) return;
    tree.value = result;
    selection.value = createInitialJobCatalogBrowseSelection(result);
    state.value = selection.value && browseLeaves.value.length ? 'ready' : 'empty';
  } catch (error) {
    if (version !== requestVersion.value || !browsing.value) return;
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位库加载失败，请重试。';
  }
}

function selectLevel1(level1Name: string) {
  const level2Name = tree.value?.categories.find((item) => item.name === level1Name)?.categories[0]?.name;
  if (!level2Name) return;
  selection.value = { level1Name, level2Name };
  state.value = browseLeaves.value.length ? 'ready' : 'empty';
}

function selectLevel2(level2Name: string) {
  if (!selection.value) return;
  selection.value = { ...selection.value, level2Name };
  state.value = browseLeaves.value.length ? 'ready' : 'empty';
}

async function searchByKeyword() {
  const normalizedKeyword = keyword.value.trim();
  if (!normalizedKeyword) {
    state.value = selection.value && browseLeaves.value.length ? 'ready' : 'empty';
    return;
  }

  const version = ++requestVersion.value;
  state.value = 'loading';
  errorMessage.value = '';
  try {
    const result = await searchMiniappJobCatalogLeaves(buildMiniappJobCatalogLeavesQuery(normalizedKeyword, selection.value ?? { level1Name: '', level2Name: '' }));
    if (version !== requestVersion.value || browsing.value) return;
    searchItems.value = result.items;
    state.value = result.items.length ? 'ready' : 'empty';
  } catch (error) {
    if (version !== requestVersion.value || browsing.value) return;
    state.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '职位搜索失败，请重试。';
  }
}

function retry() {
  if (browsing.value) {
    void loadTree();
    return;
  }
  void searchByKeyword();
}

function selectBrowseLeaf(leaf: { id: string; name: string }) {
  if (!selection.value) return;
  applySelection(toJobCatalogLeafSelection(leaf, selection.value));
}

function selectSearchLeaf(leaf: JobCatalogLeafSearchItemDto) {
  applySelection(toJobCatalogLeafSelection(leaf));
}

function applySelection(item: ReturnType<typeof toJobCatalogLeafSelection>) {
  uni.$emit('job-expectation-job-catalog-leaf-selection-applied', item);
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page expectation-job-picker" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="expectation-job-picker__search">
      <input v-model="keyword" class="expectation-job-picker__input" placeholder="搜索职位名称" confirm-type="search" aria-label="搜索完整职位库" @input="searchByKeyword" @confirm="searchByKeyword" />
    </view>

    <view v-if="state === 'loading'" class="expectation-job-picker__state" role="status">正在加载职位</view>
    <view v-else-if="state === 'error'" class="expectation-job-picker__state is-error" role="alert">
      <text>{{ errorMessage }}</text>
      <button class="expectation-job-picker__retry" @tap="retry">重试</button>
    </view>
    <view v-else-if="state === 'empty'" class="expectation-job-picker__state" role="status">{{ browsing ? '职位库暂无可选职位' : '没有匹配的职位' }}</view>

    <view v-else-if="browsing" class="expectation-job-picker__browser">
      <scroll-view class="expectation-job-picker__level1" scroll-y role="tablist" aria-label="一级职位分类">
        <view v-for="level1 in level1Categories" :key="level1.name" class="expectation-job-picker__category" :class="{ 'is-active': selection?.level1Name === level1.name }" role="tab" :aria-selected="selection?.level1Name === level1.name" @tap="selectLevel1(level1.name)">{{ level1.name }}</view>
      </scroll-view>
      <scroll-view class="expectation-job-picker__level2" scroll-y role="tablist" aria-label="二级职位分类">
        <view v-for="level2 in level2Categories" :key="level2.name" class="expectation-job-picker__category" :class="{ 'is-active': selection?.level2Name === level2.name }" role="tab" :aria-selected="selection?.level2Name === level2.name" @tap="selectLevel2(level2.name)">{{ level2.name }}</view>
      </scroll-view>
      <scroll-view class="expectation-job-picker__leaves" scroll-y role="list" aria-label="三级职位">
        <view v-for="leaf in browseLeaves" :key="leaf.id" class="expectation-job-picker__leaf" role="button" tabindex="0" :aria-label="`选择${leaf.name}`" @tap="selectBrowseLeaf(leaf)">{{ leaf.name }}</view>
      </scroll-view>
    </view>

    <scroll-view v-else class="expectation-job-picker__search-results" scroll-y role="list" aria-label="职位搜索结果">
      <view v-for="leaf in searchItems" :key="leaf.id" class="expectation-job-picker__search-item" role="button" tabindex="0" :aria-label="`选择${leaf.level1Name}-${leaf.level2Name}-${leaf.name}`" @tap="selectSearchLeaf(leaf)">
        <text class="expectation-job-picker__leaf-name">{{ leaf.name }}</text>
        <text class="expectation-job-picker__path">{{ leaf.level1Name }} - {{ leaf.level2Name }} - {{ leaf.name }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.expectation-job-picker { display: flex; height: 100vh; flex-direction: column; box-sizing: border-box; padding: 20rpx var(--ny-page-padding-x) 0; background: var(--ny-color-page-bg); }
.expectation-job-picker__search { flex: none; }
.expectation-job-picker__input { width: 100%; height: 80rpx; box-sizing: border-box; padding: 0 24rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: #fff; color: var(--ny-color-text-strong); font-size: 30rpx; }
.expectation-job-picker__state { display: flex; min-height: 180rpx; flex: 1; align-items: center; justify-content: center; gap: 16rpx; color: var(--ny-color-text-muted); font-size: 28rpx; text-align: center; }
.expectation-job-picker__state.is-error { color: var(--ny-color-danger); }
.expectation-job-picker__retry { min-height: 64rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 24rpx; background: var(--ny-color-filter-bg); color: var(--ny-color-primary); font-size: 26rpx; font-weight: 700; }
.expectation-job-picker__browser { display: grid; min-height: 0; flex: 1; margin-top: 20rpx; grid-template-columns: 164rpx 184rpx minmax(0, 1fr); border-top: 1rpx solid var(--ny-color-border); background: var(--ny-color-card-bg); }
.expectation-job-picker__level1, .expectation-job-picker__level2 { background: var(--ny-color-filter-bg); }
.expectation-job-picker__level2 { border-left: 1rpx solid var(--ny-color-border); }
.expectation-job-picker__leaves { border-left: 1rpx solid var(--ny-color-border); }
.expectation-job-picker__category, .expectation-job-picker__leaf { display: flex; min-height: 92rpx; align-items: center; box-sizing: border-box; padding: 0 18rpx; color: var(--ny-color-text-secondary); font-size: 27rpx; line-height: 1.35; }
.expectation-job-picker__category.is-active { background: #fff; color: var(--ny-color-primary); font-weight: 800; }
.expectation-job-picker__leaf { color: var(--ny-color-text-strong); font-size: 29rpx; font-weight: 700; border-bottom: 1rpx solid var(--ny-color-border); }
.expectation-job-picker__search-results { min-height: 0; flex: 1; margin-top: 20rpx; background: var(--ny-color-card-bg); }
.expectation-job-picker__search-item { display: flex; min-height: 108rpx; flex-direction: column; justify-content: center; gap: 8rpx; padding: 16rpx 24rpx; border-bottom: 1rpx solid var(--ny-color-border); }
.expectation-job-picker__leaf-name { color: var(--ny-color-text-strong); font-size: 30rpx; font-weight: 800; }
.expectation-job-picker__path { color: var(--ny-color-text-muted); font-size: 25rpx; }
:global(.ny-large-text.expectation-job-picker) .expectation-job-picker__category,
:global(.ny-large-text.expectation-job-picker) .expectation-job-picker__leaf { min-height: 112rpx; font-size: 32rpx; }
</style>
