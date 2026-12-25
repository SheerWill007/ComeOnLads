<script setup lang="ts">
defineProps<{ label: string; busy: boolean; done: boolean; problem?: string }>()
</script>

<template>
  <div class="actions">
    <UiButton type="submit" :disabled="busy">{{ busy ? 'Saving…' : label }}</UiButton>
    <span v-if="done" class="quiet" role="status">Saved.</span>
    <span v-if="problem" class="problem" role="alert">{{ problem }}</span>
  </div>
</template>
