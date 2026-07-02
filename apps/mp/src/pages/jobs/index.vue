<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import JobCard from '@/components/JobCard.vue';
import MessageFab from '@/components/MessageFab.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { getJobHomeData, loadJobHomeData } from '@/adapters/job-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import {
  getExpectationAriaLabel,
  getQuickFilterToast,
  getSelectedFilterCountText,
  quickFilters
} from './job-view';

const homeData = ref(getJobHomeData());
const contactOpen = ref(false);
const { largeTextEnabled } = useLargeText();
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(homeData.value.jobListScene.runtimeCopy, {
  getEmpty: () => homeData.value.jobListScene.items.length === 0
});

onLoad(async () => {
  showLoading();
  homeData.value = await loadJobHomeData();
  setRuntimeState('ready');
});

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

function handleRuntimeAction() {
  if (runtimeState.value === 'empty') {
    showMockToast('筛选联动待 API 参数接入');
    return;
  }

  if (runtimeState.value === 'error') {
    showLoading();
    showMockToast('正在重新请求职位 API');
  }
}
</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="jobs-page__top">
      <view class="jobs-page__expectations">
        <scroll-view class="jobs-page__expectation-scroll" scroll-x>
          <text
            v-for="(item, index) in homeData.expectations"
            :key="item.id"
            class="jobs-page__expectation"
            :class="{ 'is-active': item.isCurrent }"
            :aria-label="getExpectationAriaLabel(item, index, homeData.expectations.length)"
          >
            {{ item.title }}
          </text>
        </scroll-view>
        <view class="jobs-page__actions">
          <button class="jobs-page__icon-button" aria-label="新增求职期望" @tap="showMockToast('求职期望管理页待接入')">
            <view class="jobs-page__icon jobs-page__icon--add" aria-hidden="true">
              <view class="jobs-page__plus-line jobs-page__plus-line--horizontal" />
              <view class="jobs-page__plus-line jobs-page__plus-line--vertical" />
            </view>
          </button>
          <button class="jobs-page__icon-button" aria-label="搜索职位" @tap="showMockToast('搜索职位页待接入')">
            <view class="jobs-page__icon jobs-page__icon--search" aria-hidden="true">
              <view class="jobs-page__search-ring" />
              <view class="jobs-page__search-handle" />
            </view>
          </button>
        </view>
      </view>

      <view class="jobs-page__filters">
        <view class="jobs-page__quick">
          <text
            v-for="filter in quickFilters"
            :key="filter"
            class="jobs-page__quick-item"
            :class="{ 'is-active': filter === homeData.selectedQuickFilter }"
            @tap="filter === homeData.selectedQuickFilter ? undefined : showMockToast(getQuickFilterToast(filter))"
          >
            {{ filter }}
          </text>
        </view>
        <view class="jobs-page__filter-actions">
          <button class="jobs-page__filter-chip" @tap="showMockToast('城市切换页待接入')">{{ homeData.currentCity }}</button>
          <button class="jobs-page__filter-chip" @tap="showMockToast('筛选面板待接入')">筛选{{ getSelectedFilterCountText(homeData.selectedFilterCount) }}</button>
        </view>
      </view>
    </view>

    <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

    <view class="jobs-page__list">
      <RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" @action="handleRuntimeAction" />
      <JobCard v-for="job in homeData.jobListScene.items" v-else :key="job.id" :job="job" :large="largeTextEnabled" @tap="openJob" />
    </view>

    <MessageFab @tap="contactOpen = true" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.jobs-page {
  --jobs-list-gap: var(--ny-space-3);
  --jobs-list-top-gap: var(--ny-space-3);

  background: var(--ny-color-page-bg);
}

.jobs-page__top {
  position: sticky;
  z-index: 10;
  top: 0;
  border-bottom: 1rpx solid rgba(229, 231, 235, 0.68);
  background: var(--ny-color-card-bg);
}

.jobs-page__expectations {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 24rpx 28rpx 14rpx;
}

.jobs-page__expectation-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.jobs-page__expectation {
  display: inline-flex;
  margin-right: 44rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-body-size);
  font-weight: 600;
  line-height: var(--ny-font-body-line);
}

.jobs-page__expectation.is-active {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
}

.jobs-page__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4rpx;
}

.jobs-page__icon-button {
  display: flex;
  width: 72rpx;
  height: 72rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-title);
  font-weight: 900;
  line-height: 1;
}

.jobs-page__icon {
  position: relative;
  display: block;
  width: 40rpx;
  height: 40rpx;
}

.jobs-page__icon--search {
  width: 40rpx;
  height: 40rpx;
}

.jobs-page__plus-line,
.jobs-page__search-ring,
.jobs-page__search-handle {
  position: absolute;
  background: currentcolor;
}

.jobs-page__plus-line {
  left: 50%;
  top: 50%;
  border-radius: 999rpx;
  transform: translate(-50%, -50%);
}

.jobs-page__plus-line--horizontal {
  width: 36rpx;
  height: 4rpx;
}

.jobs-page__plus-line--vertical {
  width: 4rpx;
  height: 36rpx;
}

.jobs-page__search-ring {
  left: 3rpx;
  top: 3rpx;
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid currentcolor;
  border-radius: 999rpx;
  background: transparent;
}

.jobs-page__search-handle {
  right: 3rpx;
  bottom: 5rpx;
  width: 18rpx;
  height: 4rpx;
  border-radius: 999rpx;
  transform: rotate(45deg);
  transform-origin: center;
}

.jobs-page__filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 0 28rpx;
}

.jobs-page__quick,
.jobs-page__filter-actions {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.jobs-page__quick {
  flex: 1;
}

.jobs-page__quick-item {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 600;
  line-height: 64rpx;
}

.jobs-page__quick-item.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

.jobs-page__filter-actions {
  flex-shrink: 0;
  gap: 16rpx;
}

.jobs-page__filter-chip {
  display: flex;
  min-width: 96rpx;
  height: 56rpx;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(229, 231, 235, 0.84);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  font-weight: 500;
}

.jobs-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--jobs-list-gap);
  background: var(--ny-color-page-bg);
  padding: var(--jobs-list-top-gap) var(--ny-page-padding-x) 0;
}

.jobs-page__runtime-panel {
  margin: 20rpx var(--ny-page-padding-x) 0;
}

.ny-large-text.jobs-page .jobs-page__expectations {
  align-items: center;
  flex-direction: row;
  gap: 18rpx;
  padding: 24rpx 16rpx 8rpx;
}

.ny-large-text.jobs-page .jobs-page__expectation-scroll {
  max-width: 456rpx;
}

.ny-large-text.jobs-page .jobs-page__expectation {
  margin-right: 32rpx;
}

.ny-large-text.jobs-page .jobs-page__icon-button {
  width: 112rpx;
  height: 112rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-card-bg);
}

.ny-large-text.jobs-page .jobs-page__actions {
  gap: 16rpx;
}

.ny-large-text.jobs-page .jobs-page__filters {
  align-items: flex-start;
  flex-direction: column;
  gap: 8rpx;
  padding: 0 16rpx 20rpx;
}

.ny-large-text.jobs-page .jobs-page__quick {
  width: 100%;
  flex: none;
  gap: 40rpx;
  overflow: visible;
}

.ny-large-text.jobs-page .jobs-page__quick-item {
  position: relative;
  line-height: 72rpx;
}

.ny-large-text.jobs-page .jobs-page__quick-item.is-active::after {
  position: absolute;
  right: 0;
  bottom: 6rpx;
  left: 0;
  height: 6rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
  content: "";
}

.ny-large-text.jobs-page .jobs-page__filter-actions {
  width: auto;
  flex-wrap: wrap;
  gap: 20rpx;
}

.ny-large-text.jobs-page .jobs-page__filter-chip {
  min-width: 172rpx;
  height: 80rpx;
  border: 0;
  border-radius: 24rpx;
  padding: 0 24rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}

.ny-large-text.jobs-page .jobs-page__list {
  gap: 24rpx;
  padding: 24rpx 24rpx 0;
}
</style>
