<script setup lang="ts">
/** A page of articles: a section, a subject or a tag. */
const props = defineProps<{
  heading: string
  intro?: string
  found?: ArticlePage
  subjects?: Label[]
}>()
const lead = computed(() => (props.found?.page === 1 ? props.found.items[0] : undefined))
const rest = computed(() => props.found?.items.slice(lead.value ? 1 : 0) ?? [])
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <h1>{{ heading }}</h1>
        <p v-if="intro">{{ intro }}</p>
        <ul v-if="subjects?.length" aria-label="Subjects">
          <li v-for="subject in subjects" :key="subject.slug">
            <NuxtLink :to="`/topics/${subject.slug}`">{{ subject.name }}</NuxtLink>
          </li>
        </ul>
      </header>
      <p v-if="!found">These won't load right now. Try again in a minute.</p>
      <p v-else-if="!found.items.length" class="none">Nothing is published here yet.</p>
      <template v-else>
        <ArticleCard v-if="lead" :article="lead" look="lead" level="h2" />
        <div v-if="rest.length" class="grid-3" :class="{ after: lead }">
          <ArticleCard v-for="article in rest" :key="article.id" :article="article" level="h2" class="small" />
        </div>
        <PageNumbers :page="found.page" :pages="found.pages" />
      </template>
    </div>
  </div>
</template>

<style scoped>
ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
  padding-top: 0.5rem;
}

li a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}

.after {
  margin-top: 3.5rem;
  padding-top: 3.5rem;
  border-top: 1px solid var(--border);
}

.small :deep(h2) {
  font-size: 1.35rem;
}

.none {
  min-height: 30vh;
  font-size: 1.15rem;
}
</style>
