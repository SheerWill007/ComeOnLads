<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)
const tag = await usePage<Label>(`/api/labels/tags/${encodeURIComponent(slug)}`)
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const { data: found } = await useFetch<ArticlePage>('/api/articles', { query: { tag: slug, page } })

usePageSeo(() => ({ title: tag.value!.name, description: `Everything about ${tag.value!.name}.` }))
// Tags overlap the subjects, so search engines are pointed at those instead.
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <ArticleListing :heading="tag!.name" :found="found" />
</template>
