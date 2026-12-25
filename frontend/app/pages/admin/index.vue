<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Your posts' })

const { data: posts, error, refresh } = await useFetch<PostSummary[]>('/api/posts')
const owner = await useOwner()
const confirming = ref('')
const problem = ref('')

async function attempt(action: () => Promise<unknown>) {
  problem.value = ''
  try {
    await action()
  } catch (cause) {
    problem.value = errorMessage(cause)
  }
}

const remove = (slug: string) =>
  attempt(async () => {
    await $fetch<unknown>(`/api/posts/${slug}`, { method: 'DELETE' })
    confirming.value = ''
    await refresh()
  })

const signOut = () =>
  attempt(async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await owner.refresh()
    await navigateTo('/')
  })
</script>

<template>
  <div class="stack">
    <h1>Your posts</h1>
    <div class="actions">
      <NuxtLink to="/admin/new" class="button">New post</NuxtLink>
      <button type="button" class="link" @click="signOut">Sign out</button>
    </div>

    <p v-if="problem || error" class="problem" role="alert">
      {{ problem || "Your posts won't load right now. Try again in a minute." }}
    </p>
    <p v-else-if="!posts?.length">Nothing posted yet. The first one is yours.</p>

    <ul v-if="posts?.length" class="posts">
      <li v-for="post in posts" :key="post.slug">
        <NuxtLink :to="`/posts/${post.slug}`" class="title">{{ post.title }}</NuxtLink>
        <span class="muted">{{ post.kind === 'do' ? 'Do' : 'Have' }}</span>
        <span v-if="confirming === post.slug" class="actions" role="group" :aria-label="`Delete ${post.title}?`">
          <span>Delete for good?</span>
          <button type="button" class="link danger" @click="remove(post.slug)">Delete</button>
          <button type="button" class="link" @click="confirming = ''">Keep</button>
        </span>
        <span v-else class="actions">
          <NuxtLink :to="`/admin/edit/${post.slug}`" :aria-label="`Edit ${post.title}`">Edit</NuxtLink>
          <button type="button" class="link" :aria-label="`Delete ${post.title}`" @click="confirming = post.slug">Delete</button>
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.posts {
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}

.posts li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1.25rem;
  padding-block: 0.4rem;
  border-bottom: 1px solid var(--line);
}

.title {
  flex: 1 1 16rem;
  padding-block: 0.5rem;
  font-size: 1.125rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}
</style>
