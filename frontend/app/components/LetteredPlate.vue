<script setup lang="ts">
const props = defineProps<{ title: string; kind: PostKind }>()

// As big as the title can go: held back by its longest word, then by its length.
const size = computed(() => {
  const longestWord = Math.max(...props.title.split(/\s+/).map((word) => word.length))
  return Math.min(21, 150 / longestWord, Math.sqrt(11000 / props.title.length))
})
</script>

<template>
  <!-- Things to do are printed on paper. Things to have are cut into steel. -->
  <span class="plate" :class="kind" aria-hidden="true">
    <span class="words" :style="{ fontSize: `${size.toFixed(1)}cqi` }">{{ title }}</span>
  </span>
</template>

<style scoped>
.plate {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  container-type: inline-size;
  font-family: var(--font-display);
  text-align: center;
}

.words {
  padding: 9cqi;
  line-height: 1;
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.do {
  background: var(--paper);
  color: var(--ink);
  box-shadow: inset 0 0 0 0.5rem var(--paper), inset 0 0 0 calc(0.5rem + 1px) var(--ink);
}

.have {
  background: var(--damascus) center / 150% #6d706c;
  color: #e8c983;
  /* Gold laid into a cut: dark on the upper edge, a glint on the lower one. */
  text-shadow: 0 -1px 0 rgb(0 0 0 / 0.75), 0 1px 0 rgb(255 255 255 / 0.28);
}
</style>
