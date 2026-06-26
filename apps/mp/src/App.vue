<script setup lang="ts">
import { ApplicationStatus, applicationStatusLabelMap } from '@nuanyi/shared-kernel';
</script>

<template>
  <view class="page">
    <view class="card">
      <text class="eyebrow">暖益小程序初始化完成</text>
      <text class="title">求职端骨架已就绪</text>
      <text class="body">
        当前小程序工程用于验证 Vue 3、TypeScript 和 shared-kernel 的共享常量联通，后续职位、记录、我的三大主入口将在这里继续开发。
      </text>
      <text class="status">共享状态示例：{{ ApplicationStatus.Submitted }} / {{ applicationStatusLabelMap[ApplicationStatus.Submitted] }}</text>
    </view>
  </view>
</template>

<style>
.page {
  min-height: 100vh;
  background: #f4f7f8;
  padding: 32rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
}

.eyebrow {
  display: block;
  color: #0b9ea2;
  font-size: 26rpx;
  margin-bottom: 20rpx;
}

.title {
  display: block;
  color: #111827;
  font-size: 44rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}

.body {
  display: block;
  color: #475569;
  font-size: 30rpx;
  line-height: 1.7;
  margin-bottom: 28rpx;
}

.status {
  display: block;
  color: #0f172a;
  font-size: 28rpx;
}
</style>
