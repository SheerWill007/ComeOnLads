<script setup lang="ts">
/** The first letter of a name, shaded with a pen, for things without a photo. */
defineProps<{ name: string }>()
const id = useId()
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <!-- Strokes of uneven length and weight, so that it doesn't look ruled. -->
      <pattern :id="id" width="9" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M1 .5v7.6M3.1 3v8M5.2 0v5.4M5.3 7.2v3.4M7.4 1.6v8.6" />
      </pattern>
    </defs>
    <text x="50" y="54" :fill="`url(#${id})`">{{ name.trim().charAt(0).toUpperCase() }}</text>
  </svg>
</template>

<style scoped>
svg {
  width: 100%;
  height: 100%;
}

path {
  fill: none;
  stroke: #3a3734;
  stroke-width: 0.62;
  stroke-linecap: round;
}

text {
  font-family: var(--font-display);
  font-size: 58px;
  font-weight: 700;
  dominant-baseline: middle;
  paint-order: stroke;
  stroke: #3a3734;
  stroke-width: 0.9;
  text-anchor: middle;
}
</style>
