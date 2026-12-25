<script setup lang="ts">
const route = useRoute()
const article = await usePage<Article>(`/api/articles/${encodeURIComponent(String(route.params.slug))}`)

// The right article under the wrong section, as when a section is renamed.
const path = article.value ? articlePath(article.value) : ''
if (path && path !== route.path) {
  await navigateTo(path, { redirectCode: 301, replace: true })
}

usePageSeo((base) => {
  if (!article.value) return { title: '' }
  const { seoTitle, title, seoDescription, summary, socialImageId, image, type, category, author, publishedAt, updatedAt } =
    article.value
  const imageId = socialImageId ?? image?.id
  const publisher = { '@type': 'Organization', name: 'ComeOnLads', url: base }
  return {
    title: seoTitle || title,
    description: seoDescription || summary,
    imageId,
    type: 'article',
    schema: [
      {
        '@type': 'Article',
        headline: title,
        description: summary || undefined,
        image: imageId ? base + photoUrl(imageId) : undefined,
        datePublished: publishedAt,
        dateModified: updatedAt,
        articleSection: category?.name ?? type.name,
        author: !author || author === publisher.name ? publisher : { '@type': 'Person', name: author },
        publisher,
        mainEntityOfPage: base + path,
      },
      breadcrumbs(base, [
        { name: type.name, path: `/${type.slug}` },
        { name: title, path },
      ]),
    ],
  }
})
</script>

<template>
  <ArticleView v-if="article" :article="article" />
</template>
