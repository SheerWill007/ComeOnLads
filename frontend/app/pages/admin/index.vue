<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Dashboard' })

const owner = await useOwner()
const catalogues = await Promise.all([useCatalogue('articles'), useCatalogue('products'), useCatalogue('collections')])
const [articles, products, collections] = catalogues.map(({ data }) => data) as [
  Ref<ManagedItem[]>,
  Ref<ManagedItem[]>,
  Ref<ManagedItem[]>,
]
onMounted(() => catalogues.forEach(({ refresh }) => refresh()))

const kinds = computed(() => [
  { kind: 'articles', one: 'article', items: articles.value },
  { kind: 'products', one: 'product', items: products.value },
  { kind: 'collections', one: 'collection', items: collections.value },
])
const drafts = computed(() =>
  kinds.value.flatMap(({ kind, items }) =>
    items.filter(({ status }) => status === 'draft').map((item) => ({ ...item, kind })),
  ),
)
const unfinished = computed(() =>
  products.value.filter((item) => item.status === 'published' && (!item.url || !item.image)),
)

const problem = ref('')
async function signOut() {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await owner.refresh()
    await navigateTo('/')
  } catch (error) {
    problem.value = errorMessage(error)
  }
}
</script>

<template>
  <AdminShell heading="Dashboard">
    <template #actions>
      <UiButton as-child><NuxtLink to="/admin/articles/new">New article</NuxtLink></UiButton>
      <UiButton as-child variant="outline"><NuxtLink to="/admin/products/new">New product</NuxtLink></UiButton>
      <UiButton type="button" variant="link" @click="signOut">Sign out</UiButton>
    </template>
    <p v-if="problem || catalogues.some(({ error }) => error.value)" class="problem" role="alert">
      {{ problem || "Your work won't load right now. Try again in a minute." }}
    </p>

    <ul class="counts">
      <li v-for="{ kind, one, items } in kinds" :key="kind">
        <NuxtLink :to="`/admin/${kind}`">
          <strong>{{ items.filter((item) => standing(item) === 'Published').length }}</strong>
          published {{ items.filter((item) => standing(item) === 'Published').length === 1 ? one : kind }}
        </NuxtLink>
      </li>
    </ul>

    <div class="lists">
      <section>
        <h2>Drafts</h2>
        <ul v-if="drafts.length">
          <li v-for="item in drafts.slice(0, 10)" :key="`${item.kind}-${item.id}`">
            <NuxtLink :to="`/admin/${item.kind}/${item.id}`">{{ nameOf(item) }}</NuxtLink>
            <span class="quiet">{{ item.kind.slice(0, -1) }}</span>
          </li>
        </ul>
        <p v-else class="quiet">Nothing waiting to be published.</p>
      </section>
      <section v-if="unfinished.length">
        <h2>Products to finish</h2>
        <ul>
          <li v-for="item in unfinished.slice(0, 10)" :key="item.id">
            <NuxtLink :to="`/admin/products/${item.id}`">{{ nameOf(item) }}</NuxtLink>
            <span class="quiet">
              {{ [!item.url && 'no shop link', !item.image && 'no photo'].filter(Boolean).join(', ') }}
            </span>
          </li>
        </ul>
      </section>
    </div>
  </AdminShell>
</template>

<style scoped>
.counts {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 3rem;
  padding-block: 0.5rem 2.5rem;
  font-size: 1.25rem;
}

strong {
  margin-right: 0.35rem;
  font-family: var(--font-display);
  font-size: 2.6rem;
  font-weight: 400;
}

.lists {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
  gap: 2.5rem 4rem;
}

h2 {
  margin-bottom: 0.75rem;
}

.lists li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 1rem;
  min-height: 3rem;
  border-top: 1px solid var(--border);
}

a:hover {
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}
</style>
