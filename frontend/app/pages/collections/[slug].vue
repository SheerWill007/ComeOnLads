<script setup lang="ts">
const slug = String(useRoute().params.slug)
const collection = await usePage<Collection>(`/api/collections/${encodeURIComponent(slug)}`)

usePageSeo((base) => {
  if (!collection.value) return { title: '' }
  const { title, summary, seoTitle, seoDescription, socialImageId, image, products } = collection.value
  return {
    title: seoTitle || title,
    description: seoDescription || summary,
    imageId: socialImageId ?? image?.id,
    schema: [
      {
        '@type': 'ItemList',
        name: title,
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: product.name,
          url: `${base}/products/${product.slug}`,
        })),
      },
      breadcrumbs(base, [
        { name: 'Collections', path: '/collections' },
        { name: title, path: `/collections/${slug}` },
      ]),
    ],
  }
})
</script>

<template>
  <CollectionView v-if="collection" :collection="collection" />
</template>
