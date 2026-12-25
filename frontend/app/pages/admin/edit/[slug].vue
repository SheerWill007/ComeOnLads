<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Edit post' })

const url = `/api/posts/${encodeURIComponent(String(useRoute().params.slug))}`
const { data: post, error } = await useFetch<Post>(url)
if (!post.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
}

async function save(body: PostInput) {
  const saved = await $fetch<Post>(url, { method: 'PUT', body })
  await navigateTo(`/posts/${saved.slug}`)
}
</script>

<template>
  <div class="stack wrap">
    <h1>Edit post</h1>
    <PostForm v-if="post" :post="post" action="Save changes" :save="save" />
  </div>
</template>
