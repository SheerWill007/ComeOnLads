<script setup lang="ts">
defineProps<{ name: string; first?: boolean; last?: boolean; fixed?: boolean }>()
const emit = defineEmits<{ move: [by: -1 | 1]; remove: [] }>()
</script>

<template>
  <span class="buttons">
    <button type="button" :disabled="first" :aria-label="`Move ${name} up`" @click="emit('move', -1)">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 12 5-5 5 5" /></svg>
    </button>
    <button type="button" :disabled="last" :aria-label="`Move ${name} down`" @click="emit('move', 1)">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
    </button>
    <button v-if="!fixed" type="button" :aria-label="`Take ${name} out`" @click="emit('remove')">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8" /></svg>
    </button>
  </span>
</template>

<style scoped>
.buttons {
  display: inline-flex;
}

button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  cursor: pointer;
}

button:hover {
  background: var(--accent);
}

button:disabled {
  opacity: 0.25;
  pointer-events: none;
}

svg {
  width: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
}
</style>
