<script setup lang="ts">
/** The list of everything of one kind, to find something and open it. */
const props = defineProps<{ kind: Kind; groupName: string; groupOf: (item: ManagedItem) => string }>()
const { data: items, error, refresh } = await useCatalogue(props.kind)
onMounted(() => refresh())

const words = ref('')
const state = ref('')
const shown = computed(() => {
  const wanted = words.value.toLowerCase().trim()
  return items.value.filter(
    (item) => nameOf(item).toLowerCase().includes(wanted) && (!state.value || standing(item) === state.value),
  )
})
</script>

<template>
  <p v-if="error" class="problem" role="alert">These won't load right now. Try again in a minute.</p>
  <p v-else-if="!items.length" class="none"><slot name="empty" /></p>
  <template v-else>
    <div class="filters">
      <UiInput v-model="words" type="search" placeholder="Find by name" aria-label="Find by name" />
      <select v-model="state" class="select" aria-label="Show">
        <option value="">All</option>
        <option>Draft</option>
        <option>Scheduled</option>
        <option>Published</option>
      </select>
    </div>
    <ul>
      <li v-for="item in shown" :key="item.id">
        <NuxtLink :to="`/admin/${kind}/${item.id}`">
          <img v-if="item.image" :src="drawingUrl(item.image.id, true)" alt="" loading="lazy">
          <span v-else class="blank" />
          <span class="name">{{ nameOf(item) }}</span>
          <span class="quiet"><span class="sr-only">{{ groupName }}: </span>{{ groupOf(item) }}</span>
          <span :class="{ quiet: standing(item) === 'Published' }">
            {{ standing(item) }}<template v-if="item.featuredPosition"> · Featured</template>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <p v-if="!shown.length" class="quiet">Nothing matches.</p>
  </template>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 11rem;
  gap: 1rem;
  max-width: 40rem;
  padding-bottom: 1.5rem;
}

ul {
  border-top: 1px solid var(--border);
}

li {
  border-bottom: 1px solid var(--border);
}

a {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr) 14rem 11rem;
  align-items: center;
  gap: 0.25rem 1.25rem;
  padding-block: 0.6rem;
}

a:hover {
  background: var(--accent);
}

img,
.blank {
  width: 3.5rem;
  height: 3.5rem;
  background: var(--muted);
  object-fit: cover;
}

.name {
  font-size: 1.1rem;
  overflow-wrap: anywhere;
}

.none {
  font-size: 1.1rem;
}

@media (max-width: 56rem) {
  a {
    grid-template-columns: 3.5rem minmax(0, 1fr) auto;
  }

  a > img,
  a > .blank {
    grid-row: span 2;
  }

  .name {
    grid-column: 2 / -1;
  }
}
</style>
