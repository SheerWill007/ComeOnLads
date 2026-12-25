<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'New post' })

async function save(body: PostInput) {
  const post = await $fetch<Post>('/api/posts', { method: 'POST', body })
  await navigateTo(`/posts/${post.slug}`)
}
</script>

<template>
  <div class="stack wrap">
    <h1>New post</h1>
    <PostForm action="Post it" :save="save" />
  </div>
</template>
