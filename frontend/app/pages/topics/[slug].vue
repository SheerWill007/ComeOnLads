<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)
const { data: labels, error: problem } = await useLabels()
const subject = computed(() => labels.value.categories.find((category) => category.slug === slug))
if (!subject.value) throw createError({ statusCode: problem.value ? 503 : 404, fatal: true })

const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const { data: found } = await useFetch<ArticlePage>('/api/articles', { query: { category: slug, page } })

usePageSeo(() => ({
  title: subject.value!.name,
  description: subject.value!.description || `Articles and guides on ${subject.value!.name}.`,
  imageId: subject.value!.imageId,
}))
</script>

<template>
  <ArticleListing :heading="subject!.name" :intro="subject!.description" :found="found" />
</template>
