<script setup lang="ts">
const { data: collections } = await useFetch<CollectionSummary[]>('/api/collections')
const intro = 'Everything you need for one thing, in one place.'
usePageSeo(() => ({ title: 'Collections', description: intro }))
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <h1>Collections</h1>
        <p>{{ intro }}</p>
      </header>
      <div v-if="collections?.length" class="grid-3">
        <CollectionCard v-for="each in collections" :key="each.id" :collection="each" level="h2" />
      </div>
      <p v-else>{{ collections ? 'Nothing is published here yet.' : "These won't load right now. Try again in a minute." }}</p>
    </div>
  </div>
</template>
