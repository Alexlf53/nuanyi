<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import JobHomeFilters from '@/components/jobs/JobHomeFilters.vue';
import JobListSection from '@/components/jobs/JobListSection.vue';
import MessageFab from '@/components/MessageFab.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import { getJobHomeData, loadJobHomeData } from '@/adapters/job-adapter';
import { runMockNavigation, showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';

const homeData = ref(getJobHomeData());
const contactOpen = ref(false);
const { largeTextEnabled } = useLargeText();
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(homeData.value.jobListScene.runtimeCopy, {
  getEmpty: () => homeData.value.jobListScene.items.length === 0
});

onLoad(() => {
  void refreshJobs();
});

async function refreshJobs() {
  showLoading();
  try {
    homeData.value = await loadJobHomeData();
    setRuntimeState('ready');
  } catch {
    setRuntimeState('error');
  }
}

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

function openJobExpectations() {
  runMockNavigation({ type: 'jobExpectations' });
}

function handleRuntimeAction() {
  if (runtimeState.value === 'empty') {
    showMockToast('筛选联动功能准备中');
    return;
  }

  if (runtimeState.value === 'error') {
    void refreshJobs();
  }
}
</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <JobHomeFilters
      :current-city="homeData.currentCity"
      :expectations="homeData.expectations"
      :selected-filter-count="homeData.selectedFilterCount"
      :selected-quick-filter="homeData.selectedQuickFilter"
      @open-expectations="openJobExpectations"
      @toast="showMockToast"
    />

    <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

    <JobListSection
      :jobs="homeData.jobListScene.items"
      :large="largeTextEnabled"
      :runtime-copy="runtimeCopy"
      @job-tap="openJob"
      @runtime-action="handleRuntimeAction"
    />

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

.jobs-page__runtime-panel {
  margin: 20rpx var(--ny-page-padding-x) 0;
}
</style>
