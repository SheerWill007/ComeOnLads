<script setup lang="ts">
defineProps<{ checked: boolean }>()
defineEmits<{ change: [] }>()
</script>

<template>
  <label class="peg">
    <input type="checkbox" :checked="checked" @change="$emit('change')">
    <slot />
  </label>
</template>

<style scoped>
.peg {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  cursor: pointer;
}

/* An empty hole in the board, or a painted peg in it. */
input {
  appearance: none;
  flex: none;
  width: 1.75rem;
  height: 1.75rem;
  margin: 0;
  border: 2px solid var(--ink);
  border-radius: 50%;
  background: var(--hole);
  cursor: pointer;
  transition: background-color 0.2s ease-out, border-color 0.2s ease-out;
}

.peg:hover input:not(:checked) {
  background: color-mix(in oklch, var(--paint) 35%, var(--hole));
}

input:checked {
  border-color: var(--paint);
  background: var(--paint);
}

@media (forced-colors: active) {
  input:checked {
    background: Highlight;
    forced-color-adjust: none;
  }
}
</style>
