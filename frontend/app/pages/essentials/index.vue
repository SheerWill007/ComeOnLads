<script setup lang="ts">
const [{ data: labels }, { data: products }, { data: collections }] = await Promise.all([
  useLabels(),
  useFetch<Product[]>('/api/products'),
  useFetch<CollectionSummary[]>('/api/collections'),
])
const groups = computed(() =>
  [
    ...labels.value.productCategories.map(({ slug, name, description }) => ({ slug, name, description })),
    { slug: undefined, name: 'Also worth having', description: '' },
  ]
    .map((group) => ({
      ...group,
      products: (products.value ?? []).filter(({ category }) => category?.slug === group.slug),
    }))
    .filter(({ products: some }) => some.length),
)
const intro = 'Things that are useful, well made and worth owning. Nothing is here to fill a shelf.'

usePageSeo(() => ({ title: 'Essentials', description: intro }))
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <h1>Essentials</h1>
        <p>{{ intro }}</p>
        <nav v-if="groups.length > 1" aria-label="Kinds of product">
          <NuxtLink v-for="{ slug, name } in groups.filter((group) => group.slug)" :key="slug" :to="`/essentials/${slug}`">
            {{ name }}
          </NuxtLink>
        </nav>
      </header>

      <p v-if="!products">These won't load right now. Try again in a minute.</p>
      <p v-else-if="!products.length" class="none">Nothing is published here yet.</p>
      <template v-else>
        <AffiliateNote v-if="products.some(hasAffiliateLink)" />

        <section v-if="collections?.length" class="part">
          <div class="top">
            <h2>Collections</h2>
            <NuxtLink v-if="collections.length > 3" to="/collections">All collections</NuxtLink>
          </div>
          <div class="grid-3">
            <CollectionCard v-for="each in collections.slice(0, 3)" :key="each.id" :collection="each" />
          </div>
        </section>

        <section v-for="group in groups" :key="group.name" class="part">
          <div class="top">
            <h2>{{ group.name }}</h2>
            <NuxtLink v-if="group.slug && group.products.length > 4" :to="`/essentials/${group.slug}`">
              All {{ group.products.length }}
            </NuxtLink>
          </div>
          <p v-if="group.description" class="quiet">{{ group.description }}</p>
          <div class="tiles">
            <ProductTile v-for="product in group.products.slice(0, 4)" :key="product.id" :product="product" />
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
}

nav a,
.top a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}

.none {
  min-height: 30vh;
  font-size: 1.15rem;
}

.part {
  display: grid;
  gap: 1.75rem;
  margin-top: 3.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border);
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 1.5rem;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr));
  gap: 2.5rem clamp(1.25rem, 2.5vw, 2.25rem);
}
</style>
