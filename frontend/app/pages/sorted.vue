<script setup lang="ts">
const { seals, toggle } = useSeals()
const groups = computed(() =>
  [
    { heading: 'Things you know', items: seals.value.filter(({ path }) => !path.startsWith('/products/')) },
    { heading: 'Things you own', items: seals.value.filter(({ path }) => path.startsWith('/products/')) },
  ].filter(({ items }) => items.length),
)
usePageSeo(() => ({ title: 'Sorted' }))
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <h1>Sorted</h1>
        <p>What you've learned and what you own. This list stays in this browser and is never sent to us.</p>
      </header>
      <ClientOnly>
        <p v-if="!groups.length">
          Nothing yet. Press “I've learned this” on an article or “I own this” on a product, and it's kept here.
        </p>
        <section v-for="{ heading, items } in groups" :key="heading">
          <h2>{{ heading }}</h2>
          <ul>
            <li v-for="item in items" :key="item.path">
              <NuxtLink :to="item.path">{{ item.title }}</NuxtLink>
              <UiButton type="button" variant="link" size="sm" :aria-label="`Remove ${item.title}`" @click="toggle(item)">
                Remove
              </UiButton>
            </li>
          </ul>
        </section>
      </ClientOnly>
    </div>
  </div>
</template>

<style scoped>
section {
  max-width: 48rem;
  margin-top: 2rem;
}

h2 {
  margin-bottom: 1rem;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 3.5rem;
  border-top: 1px solid var(--border);
  font-size: 1.15rem;
}

li a:hover {
  text-decoration: underline;
}
</style>
