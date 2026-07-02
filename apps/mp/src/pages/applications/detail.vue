<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import StatusBadge from '@/components/StatusBadge.vue';
import { getApplicationDetail, loadApplicationDetail } from '@/adapters/mp-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';

const application = ref(getApplicationDetail());
const { largeTextEnabled } = useLargeText();

onLoad((query) => {
  const applicationId = typeof query?.id === 'string' ? query.id : undefined;
  application.value = getApplicationDetail(applicationId);
  void loadApplicationDetail(applicationId).then((detail) => {
    application.value = detail;
  });
});
</script>

<template>
  <view class="ny-page application-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="application-detail__summary ny-card">
      <view class="application-detail__headline">
        <text class="application-detail__title">{{ application.job.title }}</text>
        <text class="application-detail__salary">{{ application.job.salaryRange }}</text>
      </view>
      <text class="application-detail__meta">{{ application.job.companyName }} · {{ application.job.workDistrict }}</text>
      <view class="application-detail__status">
        <StatusBadge :text="application.statusText" :tone="application.statusTone" />
        <text class="application-detail__time">更新于 {{ application.updatedAt }}</text>
      </view>
    </view>

    <view class="application-detail__section ny-card">
      <text class="ny-section-title">进度时间线</text>
      <view v-for="item in application.timeline" :key="item.id" class="application-detail__timeline">
        <view class="application-detail__dot" />
        <view class="application-detail__timeline-copy">
          <text class="application-detail__timeline-title">{{ item.statusText }}</text>
          <text class="application-detail__meta">{{ item.time }} · {{ item.sourceText }}</text>
          <text class="application-detail__body">{{ item.remark }}</text>
        </view>
      </view>
    </view>

    <view v-if="application.interview" class="application-detail__section ny-card">
      <view class="application-detail__section-head">
        <text class="ny-section-title">面试进展</text>
        <StatusBadge :text="application.interview.statusView.label" :tone="application.interview.statusView.tone" />
      </view>
      <text class="application-detail__body">{{ application.interview.statusView.description }}</text>
      <view class="application-detail__facts">
        <text>轮次：第 {{ application.interview.roundIndex }} 轮</text>
        <text>时间：{{ application.interview.time }}</text>
        <text>方式：{{ application.interview.method }}</text>
        <text>地点/链接：{{ application.interview.addressOrLink }}</text>
        <text>联系人：{{ application.interview.contactName }} {{ application.interview.contactPhone }}</text>
        <text>备注：{{ application.interview.remark }}</text>
      </view>
      <view v-if="application.interview.statusView.canRespond" class="application-detail__actions">
        <button class="ny-primary-button application-detail__disabled-action" disabled @tap="showMockToast('面试确认动作待 API 接入')">接受面试</button>
        <button class="ny-plain-button application-detail__disabled-action" disabled @tap="showMockToast('面试确认动作待 API 接入')">拒绝面试</button>
      </view>
      <text v-if="application.interview.statusView.canRespond" class="application-detail__body">接受/拒绝动作待 API 接入，本页暂不模拟确认成功。</text>
      <text v-else-if="application.interview.statusView.isTerminal" class="application-detail__body">企业可能再次发起邀约，请留意后续记录和消息。</text>
    </view>

    <view v-else class="application-detail__section ny-card">
      <text class="ny-section-title">面试进展</text>
      <text class="application-detail__body">暂未收到面试安排。企业有新反馈后，会在记录和消息中提醒你。</text>
    </view>

    <view class="application-detail__section ny-card">
      <text class="ny-section-title">简历快照</text>
      <text v-if="application.resumeSnapshotCompletion" class="application-detail__body">投递时简历快照完整度 {{ application.resumeSnapshotCompletion.score }}%。</text>
      <text v-else class="application-detail__body">投递时在线简历快照已生成，后续将由 API 返回快照入口。</text>
      <button class="ny-plain-button" @tap="showMockToast('简历快照待 API 接入')">查看简历快照</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.application-detail {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.application-detail__summary,
.application-detail__section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-detail__headline,
.application-detail__status,
.application-detail__section-head,
.application-detail__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.application-detail__title {
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.application-detail__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-job-salary-size);
  font-weight: 900;
  line-height: var(--ny-font-job-salary-line);
}

.application-detail__meta,
.application-detail__time,
.application-detail__body,
.application-detail__facts {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-detail__time {
  color: var(--ny-color-text-muted);
}

.application-detail__timeline {
  display: flex;
  gap: 18rpx;
}

.application-detail__dot {
  width: 18rpx;
  height: 18rpx;
  flex-shrink: 0;
  margin-top: 14rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.application-detail__timeline-copy,
.application-detail__facts {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.application-detail__timeline-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.application-detail__actions {
  align-items: stretch;
}

.application-detail__disabled-action {
  opacity: 0.62;
}

.application-detail__actions .ny-primary-button,
.application-detail__actions .ny-plain-button {
  flex: 1;
}

.ny-large-text.application-detail .application-detail__summary,
.ny-large-text.application-detail .application-detail__section {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}

.ny-large-text.application-detail .application-detail__headline,
.ny-large-text.application-detail .application-detail__status,
.ny-large-text.application-detail .application-detail__section-head,
.ny-large-text.application-detail .application-detail__actions {
  align-items: flex-start;
  flex-direction: column;
  flex-wrap: wrap;
}

.ny-large-text.application-detail .application-detail__title,
.ny-large-text.application-detail .application-detail__salary {
  flex-basis: 100%;
}

.ny-large-text.application-detail .application-detail__salary {
  text-align: left;
}

.ny-large-text.application-detail .application-detail__timeline {
  gap: 24rpx;
}

.ny-large-text.application-detail .application-detail__actions .ny-primary-button,
.ny-large-text.application-detail .application-detail__actions .ny-plain-button {
  width: 100%;
  flex: none;
}
</style>
