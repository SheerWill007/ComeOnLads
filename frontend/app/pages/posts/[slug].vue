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
  <article v-if="post" class="post">
    <p class="muted">Something to {{ post.kind }}</p>
    <h1 class="outline" :class="{ painted: isSorted(post.slug) }">{{ post.title }}</h1>
    <PegCheck :checked="isSorted(post.slug)" @change="toggle(post.slug)">
      {{ post.kind === 'do' ? "I've done this" : "I've got this" }}
    </PegCheck>
    <p v-if="post.body" class="body">{{ post.body }}</p>
    <p class="muted meta">
      <span>Posted <time :datetime="post.createdAt">{{ posted }}</time></span>
      <NuxtLink v-if="signedIn" :to="`/admin/edit/${post.slug}`">Edit</NuxtLink>
    </p>
    <p><NuxtLink to="/">Back to the list</NuxtLink></p>
  </article>
</template>

<style scoped>
.post {
  display: grid;
  justify-items: start;
  gap: 1.25rem;
  padding-top: clamp(1.5rem, 5vw, 3.5rem);
}

.body {
  max-width: 62ch;
  padding-top: 0.75rem;
  font-size: 1.125rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.meta {
  display: flex;
  gap: 1.25rem;
}
</style>
