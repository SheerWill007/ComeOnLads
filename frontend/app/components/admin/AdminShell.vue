<script setup lang="ts">
defineProps<{ heading: string }>()
const links = [
  { label: 'Overview', to: '/admin' },
  { label: 'Articles', to: '/admin/articles' },
  { label: 'Products', to: '/admin/products' },
  { label: 'Collections', to: '/admin/collections' },
  { label: 'Sections and categories', to: '/admin/organise' },
  { label: 'Front page', to: '/admin/home' },
  { label: 'Newsletter', to: '/admin/subscribers' },
]
const route = useRoute()
const isHere = (to: string) => (to === '/admin' ? route.path === to : route.path.startsWith(to))
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <div class="paper page-end shell">
    <nav class="measure" aria-label="Dashboard">
      <NuxtLink v-for="{ label, to } in links" :key="to" :to="to" :class="{ here: isHere(to) }" :aria-current="isHere(to) ? 'page' : undefined">
        {{ label }}
      </NuxtLink>
    </nav>
    <div class="measure">
      <header>
        <h1>{{ heading }}</h1>
        <div class="actions"><slot name="actions" /></div>
      </header>
      <slot />
    </div>
  </div>
</template>

<style scoped>
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;
  padding-top: 1.25rem;
}

nav a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  border-bottom: 2px solid transparent;
}

nav a:hover,
.here {
  border-color: var(--gilt-text);
}

.here {
  font-weight: 600;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  padding-block: 2.25rem 1.75rem;
}

h1 {
  font-size: clamp(1.95rem, 3.5vw, 2.65rem);
}
</style>
