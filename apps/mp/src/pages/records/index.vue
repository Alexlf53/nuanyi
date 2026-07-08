<script setup lang="ts">
import { computed, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import RecordCard from '@/components/records/RecordCard.vue';
import RecordDateFilter from '@/components/records/RecordDateFilter.vue';
import RecordNotice from '@/components/records/RecordNotice.vue';
import RecordTabs from '@/components/records/RecordTabs.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { getRecordData, loadRecordDataWithState } from '@/adapters/application-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import { getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';

const activeTab = ref<RecordTab>('投递');
const tabs = recordTabs;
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
  uni.navigateTo({ url: getApplicationDetailUrl(applicationId, focus) });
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
    <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="(tab) => activeTab = tab" />
    <RecordDateFilter @change="showMockToast('日期筛选功能准备中')" />

    <RuntimeMockPanel class="records-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="记录列表" @change="setRuntimeState" />

    <RecordNotice
      v-if="recordLoading"
      :lines="['正在同步投递和面试进展，请稍候。', '同步完成后会更新投递记录和面试 tab，不展示平台线索处理状态。']"
    />
    <RecordNotice
      v-else-if="recordNotice"
      action-text="重试刷新"
      :lines="[recordNotice, '当前先保留本地可用记录，不会伪造投递结果或面试确认结果。']"
      @action="refreshRecordData"
    />

    <RuntimeState v-if="runtimeCopy" class="records-page__state" :copy="runtimeCopy" @action="handleRuntimeAction" />

    <view v-else-if="activeTab === '全部'" class="records-page__group">
      <text class="records-page__date-title">全部记录</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="`all-app-${item.id}`" :item="item" mode="application" @tap="openDetail(item.id)" />
      <RecordCard v-for="item in recordData.browseScene.items" :key="`all-browse-${item.id}`" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="activeTab === '我看过'" class="records-page__group">
      <text class="records-page__date-title">今天</text>
      <RecordCard v-for="item in recordData.browseScene.items" :key="item.id" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="activeTab === '投递'" class="records-page__group">
      <text class="records-page__date-title">2026-06</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="item.id" :item="item" mode="application" @tap="openDetail(item.id)" />
    </view>

    <view v-else class="records-page__group">
      <text class="records-page__date-title">面试进展</text>
      <view v-if="recordData.interviewScene.items.length === 0" class="records-page__empty ny-card">
        <text class="records-page__empty-title">暂未收到面试安排</text>
        <text class="records-page__empty-meta">企业发起邀约后，这里会展示状态、时间、方式和地点；不会展示平台线索处理状态。</text>
      </view>
      <RecordCard v-for="item in recordData.interviewScene.items" :key="item.id" :item="item" mode="interview" @tap="openDetail(item.id, 'interview')" />
    </view>

    <MessageFab @tap="contactOpen = true" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.records-page {
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.records-page__runtime-panel {
  margin-top: 20rpx;
}

.records-page__state {
  margin-top: 24rpx;
}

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

.records-page__empty-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.records-page__empty-meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.ny-large-text.records-page .records-page__group {
  gap: 24rpx;
  margin-top: 28rpx;
}

</style>
