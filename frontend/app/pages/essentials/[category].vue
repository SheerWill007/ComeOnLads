<script setup lang="ts">
const slug = String(useRoute().params.category)
const [{ data: labels, error: problem }, { data: products }] = await Promise.all([
  useLabels(),
  useFetch<Product[]>('/api/products', { query: { category: slug } }),
])
const category = computed(() => labels.value.productCategories.find((each) => each.slug === slug))
if (!category.value) throw createError({ statusCode: problem.value ? 503 : 404, fatal: true })

usePageSeo((base) => ({
  title: category.value!.name,
  description: category.value!.description || `${category.value!.name}: what we recommend, and why.`,
  imageId: category.value!.imageId ?? products.value?.find(({ image }) => image)?.image?.id,
  schema: [
    breadcrumbs(base, [
      { name: 'Essentials', path: '/essentials' },
      { name: category.value!.name, path: `/essentials/${slug}` },
    ]),
  ],
}))
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <p class="kicker"><NuxtLink to="/essentials">Essentials</NuxtLink></p>
        <h1>{{ category!.name }}</h1>
        <p v-if="category!.description">{{ category!.description }}</p>
      </header>
      <template v-if="products?.length">
        <AffiliateNote v-if="products.some(hasAffiliateLink)" />
        <div class="grid-3">
          <ProductTile v-for="product in products" :key="product.id" :product="product" level="h2" />
        </div>
      </template>
      <p v-else>Nothing is published here yet.</p>
    </div>
  </div>
</template>

<style scoped>
.grid-3 {
  margin-top: 2.5rem;
}

.kicker {
  font-size: 1.15rem;
}
</style>
