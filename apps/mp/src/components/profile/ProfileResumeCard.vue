<script setup lang="ts">
defineProps<{
  completeness: number;
}>();
</script>

<template>
  <view class="profile-resume-card ny-card">
    <view class="profile-resume-card__head">
      <view class="profile-resume-card__title-group">
        <text class="ny-section-title">求职准备度</text>
        <text class="profile-resume-card__summary">当前资料已完成 {{ completeness }}%，补齐后再投递会更稳妥。</text>
      </view>
      <text class="profile-resume-card__percent">{{ completeness }}%</text>
    </view>
    <view class="profile-resume-card__progress">
      <view class="profile-resume-card__progress-fill" :style="{ width: `${completeness}%` }" />
    </view>
    <text class="profile-resume-card__hint">优先补齐教育、工作经历和认证资料，投递前更容易判断自己是否符合岗位要求。</text>
  </view>
</template>

<style scoped lang="scss">
.profile-resume-card {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
  padding: 32rpx;
}

.profile-resume-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.profile-resume-card__title-group {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 10rpx;
}

.profile-resume-card__percent {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-resume-card__summary {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-resume-card__progress {
  overflow: hidden;
  height: 18rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
}

.profile-resume-card__progress-fill {
  height: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.profile-resume-card__hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}
</style>
