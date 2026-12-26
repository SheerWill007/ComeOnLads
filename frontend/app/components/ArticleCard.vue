<script setup lang="ts">
withDefaults(
  defineProps<{
    article: ArticleSummary
    /** `lead` is the big one at the top, and `row` is a line in a list. */
    look?: 'card' | 'lead' | 'row'
    level?: 'h2' | 'h3'
  }>(),
  { look: 'card', level: 'h3' },
)
</script>

<template>
  <article :class="look">
    <MountedPhoto
      v-if="look !== 'row' || article.image"
      class="picture"
      :image="article.image"
      :name="article.title"
      :eager="look === 'lead'"
      :sizes="look === 'lead' ? '(max-width: 56rem) 92vw, 46rem' : look === 'row' ? '10rem' : '(max-width: 40rem) 92vw, 25rem'"
    />
    <div class="words">
      <p class="kicker">{{ article.category?.name ?? article.type.name }}</p>
      <component :is="level" class="title">
        <NuxtLink :to="articlePath(article)">{{ article.title }}</NuxtLink>
      </component>
      <p v-if="article.summary" class="summary">{{ article.summary }}</p>
      <p class="quiet">{{ article.readingMinutes }} minute read</p>
    </div>
  </article>
</template>

<style scoped>
article {
  position: relative;
  display: grid;
  align-content: start;
  gap: 1.1rem;
}

.words {
  display: grid;
  align-content: start;
  gap: 0.4rem;
}

/* The whole card can be clicked, but only the title is a link. */
.title a::after {
  position: absolute;
  inset: 0;
  content: '';
}

.title {
  font-family: var(--font-sans);
  font-weight: 700;
}

.title a {
  background: linear-gradient(var(--gilt-text), var(--gilt-text)) 0 100% / 0 1px no-repeat;
  transition: background-size 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}

article:hover .title a,
.title a:focus-visible {
  background-size: 100% 1px;
}

.picture :deep(img) {
  transition: scale 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.picture {
  overflow: hidden;
}

article:hover .picture :deep(img) {
  scale: 1.025;
}

.summary {
  line-height: 1.45;
}

.lead {
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  align-items: center;
  gap: clamp(1.5rem, 4vw, 4rem);
}

.lead .title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 4.8vw, 4.2rem);
  font-weight: 400;
  line-height: 1.04;
}

.lead .words {
  gap: 0.9rem;
}

.lead .summary {
  font-size: 1.2rem;
}

.row {
  grid-template-columns: minmax(0, 1fr);
  padding-block: 1.5rem;
  border-top: 1px solid var(--border);
}

.row:has(.picture) {
  grid-template-columns: 9.5rem minmax(0, 1fr);
  gap: 1.75rem;
}

@media (max-width: 56rem) {
  .lead {
    grid-template-columns: minmax(0, 1fr);
  }

  .row:has(.picture) {
    grid-template-columns: 6.5rem minmax(0, 1fr);
    gap: 1.1rem;
  }
}
</style>
