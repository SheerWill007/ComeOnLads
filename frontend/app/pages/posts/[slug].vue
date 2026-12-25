<script setup lang="ts">
const slug = String(useRoute().params.slug)
const { data: post, error } = await useFetch<Post>(`/api/posts/${encodeURIComponent(slug)}`)
if (!post.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
}

const { isSorted, toggle } = useSorted()
const { signedIn } = await useOwner()

const posted = computed(() =>
  new Date(post.value!.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
)

useSeoMeta({
  title: () => post.value?.title,
  description: () => post.value?.body.replace(/\s+/g, ' ').slice(0, 155) || undefined,
})
</script>

<template>
  <article v-if="post">
    <div class="moulding gilt">
      <MagnifyingGlass>
        <img v-if="post.imageId" :src="photoUrl(post.imageId)" :alt="post.title" fetchpriority="high">
        <div v-else class="lettered"><LetteredPlate :title="post.title" :kind="post.kind" /></div>
      </MagnifyingGlass>
    </div>

    <div class="words">
      <h1>{{ post.title }}</h1>
      <p class="quiet">Something to {{ post.kind }}</p>
      <p v-if="post.body" class="body">{{ post.body }}</p>
      <SaveToggle
        :saved="isSorted(post.slug)"
        :idle-text="post.kind === 'do' ? 'I\'ve done this' : 'I\'ve got this'"
        saved-text="Sorted"
        @change="toggle(post.slug)"
      />
      <p class="quiet meta">
        <span>Posted <time :datetime="post.createdAt">{{ posted }}</time></span>
        <NuxtLink v-if="signedIn" :to="`/admin/edit/${post.slug}`">Edit</NuxtLink>
        <NuxtLink :to="`/${post.kind}`">More to {{ post.kind }}</NuxtLink>
      </p>
    </div>
  </article>
</template>

<style scoped>
article {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 6fr);
  align-items: start;
  gap: clamp(2.5rem, 7vw, 7rem);
  max-width: 88rem;
  margin-inline: auto;
  padding: clamp(2rem, 4vw, 3.5rem) calc(var(--edge) + 0.75rem) 3rem;
}

.moulding {
  --size: clamp(1.1rem, 2.2vw, 2.1rem);
  position: relative;
}

img {
  width: 100%;
  max-width: none;
}

.lettered {
  position: relative;
  aspect-ratio: 3 / 4;
}

.words {
  position: sticky;
  top: calc(var(--header) + 2rem);
  display: grid;
  justify-items: start;
  gap: 1.5rem;
}

.body {
  max-width: 60ch;
  font-size: 1.3rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
}

@media (max-width: 56rem) {
  article {
    grid-template-columns: minmax(0, 1fr);
  }

  .words {
    position: static;
  }
}
</style>
