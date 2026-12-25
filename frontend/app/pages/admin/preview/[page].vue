<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
// The address ends in something like "articles-12".
const [, kind, id] = String(useRoute().params.page).match(/^(articles|collections)-(\d+)$/) ?? []
if (!kind) throw createError({ statusCode: 404, fatal: true })

const { data, error } = await useFetch<Article | Collection>(`/api/admin/${kind}/${id}/preview`)
if (!data.value) throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
useHead({ title: () => `Preview: ${data.value!.title}` })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div>
    <p class="note">
      Only you can see this preview. <NuxtLink :to="`/admin/${kind}/${id}`">Back to editing</NuxtLink>
    </p>
    <ArticleView v-if="kind === 'articles'" :article="data as Article" />
    <CollectionView v-else :collection="data as Collection" />
  </div>
</template>

<style scoped>
.note {
  padding: 0.6rem var(--edge);
  background: var(--brass);
  color: var(--ink);
  text-align: center;
}

.note a {
  text-decoration-color: var(--ink);
}
</style>
