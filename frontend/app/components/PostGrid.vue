<script setup lang="ts">
defineProps<{
  posts: PostSummary[]
  across: 3 | 4
  /** The first thing on the page, so its first row shouldn't wait to load. */
  first?: boolean
}>()
</script>

<template>
  <ul class="grid" :class="`across-${across}`">
    <HungPost
      v-for="(post, index) in posts"
      :key="post.slug"
      :post="post"
      :eager="first && index < across"
    />
  </ul>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  align-items: start;
  gap: clamp(3.5rem, 6vw, 6rem) clamp(1.5rem, 4vw, 4.5rem);
  max-width: 96rem;
  margin: 0 auto;
  padding: 0 var(--edge) 4rem;
  list-style: none;
}

.across-4 {
  --columns: 4;
}

.across-3 {
  --columns: 3;
}

/* Hung by eye, not by ruler: different shapes at different heights. */
.grid > :nth-child(4n + 2) {
  --shape: 4 / 5;
  margin-top: 4.5rem;
}

.grid > :nth-child(4n + 3) {
  --shape: 1 / 1.12;
  margin-top: 1.25rem;
}

.grid > :nth-child(4n) {
  margin-top: 5.75rem;
}

@media (max-width: 48rem) {
  .grid {
    --columns: 2;
    gap: 3rem 1.1rem;
  }

  .grid > :nth-child(n) {
    margin-top: 0;
  }

  .grid > :nth-child(even) {
    margin-top: 2.75rem;
  }
}
</style>
