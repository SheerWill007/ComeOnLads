<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Your posts' })

const { data: posts, error, refresh } = await usePosts()
const { data: site } = await useFetch<Site>('/api/site')
const owner = await useOwner()
const problem = ref('')
const hero = ref<Photo>(site.value?.heroImageId ?? null)
const savingHero = ref(false)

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
    await refresh()
  })

const saveHero = (photo: Photo) =>
  attempt(async () => {
    savingHero.value = true
    try {
      const heroImageId = await savePhoto(photo, 2400)
      await $fetch('/api/site', { method: 'PUT', body: { heroImageId } })
      hero.value = heroImageId
    } finally {
      savingHero.value = false
    }
  })

const signOut = () =>
  attempt(async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await owner.refresh()
    await navigateTo('/')
  })
</script>

<template>
  <div class="stack wrap">
    <h1>Your posts</h1>
    <div class="actions">
      <UiButton as-child><NuxtLink to="/admin/new">New post</NuxtLink></UiButton>
      <UiButton type="button" variant="link" @click="signOut">Sign out</UiButton>
    </div>

    <p v-if="problem || error" class="problem" role="alert">
      {{ problem || "Your posts won't load right now. Try again in a minute." }}
    </p>
    <p v-else-if="!posts.length">Nothing posted yet. The first one is yours.</p>

    <ul v-if="posts.length">
      <li v-for="post in posts" :key="post.slug">
        <NuxtLink :to="`/posts/${post.slug}`" class="title">{{ post.title }}</NuxtLink>
        <span class="quiet">{{ post.kind === 'do' ? 'Do' : 'Have' }}</span>
        <UiButton as-child variant="link" size="sm">
          <NuxtLink :to="`/admin/edit/${post.slug}`" :aria-label="`Edit ${post.title}`">Edit</NuxtLink>
        </UiButton>
        <UiAlertDialog>
          <UiAlertDialogTrigger as-child>
            <UiButton type="button" variant="link" size="sm" :aria-label="`Delete ${post.title}`">Delete</UiButton>
          </UiAlertDialogTrigger>
          <UiAlertDialogContent>
            <UiAlertDialogHeader>
              <UiAlertDialogTitle class="text-3xl font-normal">Delete “{{ post.title }}”?</UiAlertDialogTitle>
              <UiAlertDialogDescription class="text-lg">
                It comes off the wall for good. You can't undo this.
              </UiAlertDialogDescription>
            </UiAlertDialogHeader>
            <UiAlertDialogFooter>
              <UiAlertDialogCancel>Keep it</UiAlertDialogCancel>
              <UiAlertDialogAction class="bg-destructive text-foreground" @click="remove(post.slug)">
                Delete it
              </UiAlertDialogAction>
            </UiAlertDialogFooter>
          </UiAlertDialogContent>
        </UiAlertDialog>
      </li>
    </ul>

    <PhotoField
      :model-value="hero"
      label="Your own picture at the top of the site"
      :hint="savingHero ? 'Saving…' : 'It replaces the ship. Wide photos fit best, and it goes live as soon as you choose it.'"
      :disabled="savingHero"
      @update:model-value="saveHero"
    />
  </div>
</template>

<style scoped>
ul {
  border-top: 2px solid var(--brass);
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1.25rem;
  padding-block: 0.35rem;
  border-bottom: 1px solid var(--border);
}

.title {
  flex: 1 1 16rem;
  padding-block: 0.5rem;
  font-size: 1.3rem;
  overflow-wrap: anywhere;
}

.title:hover {
  color: var(--brass);
}
</style>
