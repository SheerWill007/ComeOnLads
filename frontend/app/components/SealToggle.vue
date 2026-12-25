<script setup lang="ts">
const props = defineProps<{ path: string; title: string; idleText: string; savedText: string }>()
const { isSealed, toggle } = useSeals()
</script>

<template>
  <SaveToggle
    :saved="isSealed(props.path)"
    :idle-text="idleText"
    :saved-text="savedText"
    @change="toggle({ path: props.path, title })"
  />
</template>
