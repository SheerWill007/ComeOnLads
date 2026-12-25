<script setup lang="ts">
useSeoMeta({
  description: 'The things a grown man needs to do, and the things he needs to have.',
})

const kinds: { label: string; value?: PostKind }[] = [
  { label: 'Everything' },
  { label: 'To do', value: 'do' },
  { label: 'To have', value: 'have' },
]

const route = useRoute()
const { data: posts, error } = await useFetch<PostSummary[]>('/api/posts')
const { isSorted, toggle } = useSorted()

const kind = computed(() => kinds.find(({ value }) => value === route.query.kind)?.value)
const shown = computed(() =>
  (posts.value ?? []).filter((post) => !kind.value || post.kind === kind.value),
)
const sortedCount = computed(() => shown.value.filter((post) => isSorted(post.slug)).length)
</script>

<template>
  <div>
    <div class="intro">
      <h1>Come on, lads.</h1>
      <p>
        The things a grown man needs to do, and the things he needs to have.
        Tick off what you've sorted.
      </p>
    </div>

    <p v-if="error" class="problem" role="alert">
      The list won't load right now. Try again in a minute.
    </p>
    <p v-else-if="!posts?.length" class="empty">Nothing on the board yet.</p>

    <template v-else>
      <div class="bar">
        <nav aria-label="Filter the list">
          <NuxtLink
            v-for="{ label, value } in kinds"
            :key="label"
            :to="{ path: '/', query: value ? { kind: value } : {} }"
            :aria-current="kind === value ? 'page' : undefined"
            :class="{ current: kind === value }"
          >
            {{ label }}
          </NuxtLink>
        </nav>
        <p aria-live="polite">{{ sortedCount }} of {{ shown.length }} sorted</p>
      </div>

      <ul v-if="shown.length" class="board">
        <li v-for="post in shown" :key="post.slug">
          <PegCheck :checked="isSorted(post.slug)" @change="toggle(post.slug)">
            <span class="visually-hidden">Sorted: {{ post.title }}</span>
          </PegCheck>
          <h2>
            <NuxtLink
              :to="`/posts/${post.slug}`"
              class="outline"
              :class="{ painted: isSorted(post.slug) }"
            >{{ post.title }}</NuxtLink>
          </h2>
          <span class="kind">{{ post.kind === 'do' ? 'Do' : 'Have' }}</span>
        </li>
      </ul>
      <p v-else class="empty">Nothing {{ kind === 'do' ? 'to do' : 'to have' }} yet.</p>
    </template>
  </div>
</template>

<style scoped>
.intro {
  display: grid;
  gap: 1rem;
  padding-block: clamp(2rem, 6vw, 4.5rem) clamp(2rem, 5vw, 3.5rem);
}

.intro p {
  max-width: 34ch;
  font-size: 1.25rem;
  line-height: 1.45;
}

.bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0 1.5rem;
  border-bottom: 2px solid var(--ink);
}

.bar nav {
  display: flex;
  gap: 1.25rem;
}

.bar a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: none;
}

.bar a:hover {
  text-decoration: underline;
}

.bar .current {
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
}

.bar p {
  font-variant-numeric: tabular-nums;
}

.board {
  margin: 0;
  padding: 0;
  list-style: none;
}

.board li {
  --title-size: clamp(2.1rem, 6.5vw, 4rem);
  --title-line: calc(var(--title-size) * var(--display-leading));

  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: start;
  gap: 0 clamp(0.5rem, 2vw, 1.25rem);
  padding-block: clamp(0.9rem, 2.5vw, 1.4rem);
  border-bottom: 1px solid var(--line);
}

.board h2 {
  font-size: var(--title-size);
}

/* Centre the peg and the label on the first line, even when the title wraps. */
.board .peg {
  margin-block: calc((var(--title-line) - 2.75rem) / 2);
}

.kind {
  display: flex;
  align-items: center;
  height: var(--title-line);
  color: var(--muted);
}

.empty {
  padding-block: 1.5rem;
  border-top: 2px solid var(--ink);
  font-size: 1.25rem;
}

.bar + .empty {
  border-top: 0;
}
</style>
