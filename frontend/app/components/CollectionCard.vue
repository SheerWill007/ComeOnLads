<script setup lang="ts">
withDefaults(defineProps<{ collection: CollectionSummary; level?: 'h2' | 'h3' }>(), { level: 'h3' })
</script>

<template>
  <article>
    <MountedPhoto :image="collection.image" :name="collection.title" sizes="(max-width: 40rem) 92vw, 25rem" />
    <component :is="level">
      <NuxtLink :to="`/collections/${collection.slug}`">{{ collection.title }}</NuxtLink>
    </component>
    <p v-if="collection.summary">{{ collection.summary }}</p>
    <p class="quiet">{{ collection.productCount }} {{ collection.productCount === 1 ? 'thing' : 'things' }}</p>
  </article>
</template>

<style scoped>
article {
  position: relative;
  display: grid;
  align-content: start;
  gap: 0.45rem;
}

.mounted {
  margin-bottom: 0.7rem;
}

h2,
h3 {
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: 1.45rem;
}

a::after {
  position: absolute;
  inset: 0;
  content: '';
}

article:hover a {
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
  text-decoration-thickness: 1px;
}
</style>
