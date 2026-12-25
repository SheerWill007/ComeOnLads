<script setup lang="ts">
const route = useRoute()
const query = computed(() => String(route.query.q ?? '').trim())
const typed = ref(query.value)
watch(query, (words) => (typed.value = words))

const { data: found, error } = await useFetch<SearchResults>('/api/search', { query: { q: query } })
const total = computed(() =>
  found.value ? Object.values(found.value).reduce((sum: number, list: unknown[]) => sum + list.length, 0) : 0,
)
const submit = () => navigateTo({ path: '/search', query: typed.value.trim() ? { q: typed.value.trim() } : {} })

usePageSeo(() => ({ title: query.value ? `Search: ${query.value}` : 'Search' }))
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <h1>Search</h1>
        <form role="search" action="/search" @submit.prevent="submit">
          <UiLabel for="q" class="sr-only">Search for</UiLabel>
          <UiInput id="q" v-model="typed" name="q" type="search" maxlength="200" autocomplete="off" />
          <UiButton type="submit">Search</UiButton>
        </form>
      </header>

      <p v-if="error" class="problem" role="alert">Search isn't working right now. Try again in a minute.</p>
      <p v-else-if="query" role="status" class="quiet">
        {{ total ? `${total} ${total === 1 ? 'result' : 'results'} for “${query}”` : `Nothing found for “${query}”. Try fewer words, or a different one.` }}
      </p>

      <template v-if="found && total">
        <ul v-if="found.categories.length" class="subjects" aria-label="Subjects">
          <li v-for="{ name, path } in found.categories" :key="path"><NuxtLink :to="path">{{ name }}</NuxtLink></li>
        </ul>
        <section v-if="found.articles.length">
          <h2>Articles</h2>
          <div><ArticleCard v-for="article in found.articles" :key="article.id" :article="article" look="row" /></div>
        </section>
        <section v-if="found.collections.length">
          <h2>Collections</h2>
          <div class="grid-3"><CollectionCard v-for="each in found.collections" :key="each.id" :collection="each" /></div>
        </section>
        <section v-if="found.products.length">
          <h2>Products</h2>
          <AffiliateNote v-if="found.products.some(hasAffiliateLink)" />
          <div class="grid-3"><ProductTile v-for="product in found.products" :key="product.id" :product="product" /></div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
form {
  display: flex;
  gap: 0.75rem;
  max-width: 42rem;
}

section {
  display: grid;
  gap: 1.5rem;
  margin-top: 3rem;
}

.subjects {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
  margin-top: 1.5rem;
}

.subjects a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}
</style>
