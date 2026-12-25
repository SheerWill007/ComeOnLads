<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.section)
const { data: labels, error: problem } = await useLabels()
const section = computed(() => labels.value.types.find((type) => type.slug === slug))
if (!section.value) throw createError({ statusCode: problem.value ? 503 : 404, fatal: true })

const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const { data: found } = await useFetch<ArticlePage>('/api/articles', { query: { type: slug, page } })

usePageSeo(() => ({
  title: section.value!.name,
  description: section.value!.description,
  imageId: section.value!.imageId,
}))
</script>

<template>
  <ArticleListing
    :heading="section!.name"
    :intro="section!.description"
    :found="found"
    :subjects="labels.categories.filter(({ count }) => count)"
  />
</template>
