<script setup lang="ts">
defineProps<{ page: number; pages: number }>()
const route = useRoute()
const to = (page: number) => ({ path: route.path, query: page > 1 ? { page } : {} })
</script>

<template>
  <nav v-if="pages > 1" aria-label="Pages">
    <UiButton v-if="page > 1" as-child variant="outline"><NuxtLink :to="to(page - 1)" rel="prev">Newer</NuxtLink></UiButton>
    <span>Page {{ page }} of {{ pages }}</span>
    <UiButton v-if="page < pages" as-child variant="outline"><NuxtLink :to="to(page + 1)" rel="next">Older</NuxtLink></UiButton>
  </nav>
</template>

<style scoped>
nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding-top: 4rem;
}
</style>
