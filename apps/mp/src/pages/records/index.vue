<script setup lang="ts">
import { computed, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { getRecordData, loadRecordDataWithState } from '@/adapters/application-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';

const activeTab = ref<'全部' | '我看过' | '投递' | '面试'>('投递');
const tabs = ['全部', '我看过', '投递', '面试'] as const;
const recordData = ref(getRecordData());
const contactOpen = ref(false);
const recordNotice = ref('');
const recordLoading = ref(false);
const { largeTextEnabled } = useLargeText();
const activeScene = computed(() => {
  if (activeTab.value === '全部') {
    return {
      items: [...recordData.value.applicationScene.items, ...recordData.value.interviewScene.items, ...recordData.value.browseScene.items],
      runtimeCopy: recordData.value.applicationScene.runtimeCopy
    };
  }

  if (activeTab.value === '我看过') {
    return recordData.value.browseScene;
  }

  if (activeTab.value === '面试') {
    return recordData.value.interviewScene;
  }

  return recordData.value.applicationScene;
});
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(recordData.value.applicationScene.runtimeCopy, {
  getEmpty: () => activeScene.value.items.length === 0
});

onShow(async () => {
  recordData.value = getRecordData();
  await refreshRecordData();
});

function openDetail(applicationId: string, focus?: 'interview') {
  uni.navigateTo({ url: `/pages/applications/detail?id=${applicationId}${focus === 'interview' ? '&focus=interview' : ''}` });
}

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

function handleRuntimeAction() {
  showLoading();
  showMockToast('正在重新加载面试进展');
  void refreshRecordData();
}

async function refreshRecordData() {
  recordLoading.value = true;
  const result = await loadRecordDataWithState();
  recordData.value = result.data;
  recordNotice.value = result.notice ?? '';
  recordLoading.value = false;
}
</script>

<template>
  <view class="ny-page records-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="records-page__tabs">
      <button v-for="tab in tabs" :key="tab" class="records-page__tab" :class="{ 'is-active': activeTab === tab }" @tap="activeTab = tab">{{ tab }}</button>
    </view>
    <view class="records-page__date-filter ny-card">
      <text>日期范围：近 30 天</text>
      <text class="records-page__date-action" @tap="showMockToast('日期筛选待 API 接入')">更改</text>
    </view>

    <RuntimeMockPanel class="records-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="记录列表" @change="setRuntimeState" />

    <view v-if="recordLoading" class="records-page__notice ny-card">
      <text>正在同步面试进展，请稍候。</text>
      <text>同步完成后会更新投递记录和面试 tab，不展示平台线索处理状态。</text>
    </view>
    <view v-else-if="recordNotice" class="records-page__notice ny-card">
      <text>{{ recordNotice }}</text>
      <text>当前先保留本地可用记录，不会伪造接受或拒绝结果。</text>
      <button class="ny-plain-button records-page__notice-action" @tap="refreshRecordData">重试刷新</button>
    </view>

    <RuntimeState v-if="runtimeCopy" class="records-page__state" :copy="runtimeCopy" @action="handleRuntimeAction" />

    <view v-else-if="activeTab === '全部'" class="records-page__group">
      <text class="records-page__date-title">全部记录</text>
      <view v-for="item in recordData.applicationScene.items" :key="`all-app-${item.id}`" class="records-page__card ny-card" @tap="openDetail(item.id)">
        <view class="records-page__card-main">
          <text class="records-page__job">{{ item.job.title }}</text>
          <text class="records-page__salary">{{ item.job.salaryRange }}</text>
        </view>
        <text class="records-page__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <view class="records-page__status-line">
          <StatusBadge :text="item.statusText" :tone="item.statusTone" />
          <text class="records-page__time">投递：{{ item.submittedAt }}</text>
        </view>
        <view v-if="item.interview" class="records-page__interview-line">
          <StatusBadge :text="item.interview.statusView.label" :tone="item.interview.statusView.tone" />
          <text>{{ item.interview.statusView.description }}</text>
        </view>
      </view>
      <view v-for="item in recordData.browseScene.items" :key="`all-browse-${item.id}`" class="records-page__card ny-card" @tap="openJob(item.job.id)">
        <view class="records-page__card-main">
          <text class="records-page__job">{{ item.job.title }}</text>
          <text class="records-page__salary">{{ item.job.salaryRange }}</text>
        </view>
        <text class="records-page__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <text class="records-page__time">浏览时间：{{ item.browsedAt }}</text>
      </view>
    </view>

    <view v-else-if="activeTab === '我看过'" class="records-page__group">
      <text class="records-page__date-title">今天</text>
      <view v-for="item in recordData.browseScene.items" :key="item.id" class="records-page__card ny-card" @tap="openJob(item.job.id)">
        <view class="records-page__card-main">
          <text class="records-page__job">{{ item.job.title }}</text>
          <text class="records-page__salary">{{ item.job.salaryRange }}</text>
        </view>
        <text class="records-page__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <text class="records-page__time">浏览时间：{{ item.browsedAt }}</text>
      </view>
    </view>

    <view v-else-if="activeTab === '投递'" class="records-page__group">
      <text class="records-page__date-title">2026-06</text>
      <view v-for="item in recordData.applicationScene.items" :key="item.id" class="records-page__card ny-card" @tap="openDetail(item.id)">
        <view class="records-page__card-main">
          <text class="records-page__job">{{ item.job.title }}</text>
          <text class="records-page__salary">{{ item.job.salaryRange }}</text>
        </view>
        <text class="records-page__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <view class="records-page__status-line">
          <StatusBadge :text="item.statusText" :tone="item.statusTone" />
          <text class="records-page__time">投递：{{ item.submittedAt }}</text>
        </view>
        <view v-if="item.interview" class="records-page__interview-line">
          <StatusBadge :text="item.interview.statusView.label" :tone="item.interview.statusView.tone" />
          <text>{{ item.interview.statusView.description }}</text>
        </view>
      </view>
    </view>

    <view v-else class="records-page__group">
      <text class="records-page__date-title">面试进展</text>
      <view v-if="recordData.interviewScene.items.length === 0" class="records-page__empty ny-card">
        <text class="records-page__empty-title">暂未收到面试安排</text>
        <text class="records-page__meta">企业发起邀约后，这里会展示状态、时间、方式和地点；不会展示平台线索处理状态。</text>
      </view>
      <view v-for="item in recordData.interviewScene.items" :key="item.id" class="records-page__card ny-card" @tap="openDetail(item.id, 'interview')">
        <view class="records-page__card-main">
          <text class="records-page__job">{{ item.job.title }}</text>
          <StatusBadge v-if="item.interview" :text="item.interview.statusView.label" :tone="item.interview.statusView.tone" />
        </view>
        <text class="records-page__meta">{{ item.job.companyName }} · {{ item.interview?.method }} · {{ item.interview?.addressOrLink }}</text>
        <text v-if="item.interview" class="records-page__meta">{{ item.interview.statusView.description }}</text>
        <text class="records-page__time">面试时间：{{ item.interview?.time }}</text>
        <text class="records-page__link">查看投递详情和面试安排</text>
      </view>
    </view>

    <MessageFab @tap="contactOpen = true" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.records-page {
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.records-page__tabs {
  display: flex;
  gap: 28rpx;
  padding: 4rpx 0 20rpx;
}

.records-page__tab {
  min-width: 112rpx;
  height: 72rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-section-size);
  font-weight: 700;
}

.records-page__tab.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

.records-page__date-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__interview-line {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__date-action {
  color: var(--ny-color-primary);
  font-weight: 800;
}

.records-page__runtime-panel {
  margin-top: 20rpx;
}

.records-page__state {
  margin-top: 24rpx;
}

.records-page__notice,
.records-page__empty {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__notice-action {
  align-self: flex-start;
  padding: 0 24rpx;
}

.records-page__group {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 24rpx;
}

.records-page__date-title {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__empty-title,
.records-page__link {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.records-page__link {
  color: var(--ny-color-primary);
}

.records-page__card {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 28rpx;
}

.records-page__card-main,
.records-page__status-line {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.records-page__card-main {
  justify-content: space-between;
}

.records-page__status-line {
  flex-wrap: wrap;
  justify-content: flex-start;
}

.records-page__job {
  min-width: 0;
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.records-page__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.records-page__meta,
.records-page__time {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__time {
  color: var(--ny-color-text-muted);
}

.ny-large-text.records-page .records-page__tabs {
  gap: 32rpx;
  overflow-x: auto;
  padding: 8rpx 0 28rpx;
  white-space: nowrap;
}

.ny-large-text.records-page .records-page__tab {
  min-width: auto;
  height: 64rpx;
  flex: none;
  font-size: 42rpx;
  line-height: 56rpx;
}

.ny-large-text.records-page .records-page__date-filter {
  align-self: flex-start;
  border: 0;
  border-radius: 20rpx;
  background: var(--ny-color-filter-bg);
  padding: 8rpx 28rpx;
}

.ny-large-text.records-page .records-page__group {
  gap: 24rpx;
  margin-top: 28rpx;
}

.ny-large-text.records-page .records-page__card {
  gap: 24rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.records-page .records-page__card-main {
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.ny-large-text.records-page .records-page__job {
  min-width: 0;
  flex: 1;
  font-size: var(--ny-font-job-title-size);
  line-height: var(--ny-font-job-title-line);
}

.ny-large-text.records-page .records-page__salary {
  width: 184rpx;
  flex: 0 0 184rpx;
  font-size: 44rpx;
  line-height: 56rpx;
  text-align: right;
}

.ny-large-text.records-page .records-page__status-line {
  flex-direction: row;
  gap: 20rpx;
}
</style>
