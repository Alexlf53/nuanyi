<script setup lang="ts">
import './styles/tokens.scss';
import './styles/global.scss';
import { useLargeText } from './composables/useLargeText';

const { largeTextEnabled } = useLargeText();
</script>

<template>
  <view class="ny-app-shell" :class="{ 'ny-large-text': largeTextEnabled }">
    <slot />
  </view>
</template>
