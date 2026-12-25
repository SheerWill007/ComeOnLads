<script setup lang="ts">
definePageMeta({
  validate: ({ params }) => params.kind === 'do' || params.kind === 'have',
})

const kind = useRoute().params.kind as PostKind
const { data: posts, error } = await usePosts()
const shown = computed(() => posts.value.filter((post) => post.kind === kind))

useSeoMeta({
  title: `Things to ${kind}`,
  description: `The things a grown man needs to ${kind}.`,
})
</script>

<template>
  <div>
    <h1>To {{ kind }}</h1>
    <WallText v-if="error" heading="The list won't load right now">
      <p>Try again in a minute.</p>
    </WallText>
    <WallText v-else-if="!shown.length" heading="Nothing here yet">
      <p><NuxtLink to="/">Back to the start</NuxtLink></p>
    </WallText>
    <PostGrid v-else :posts="shown" :across="4" first />
  </div>
</template>

<style scoped>
h1 {
  padding: clamp(1.5rem, 4vw, 3.5rem) var(--edge) clamp(2.5rem, 5vw, 4.5rem);
  text-align: center;
}
</style>
