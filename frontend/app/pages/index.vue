<script setup lang="ts">
useSeoMeta({
  description: 'The things a grown man needs to do, and the things he needs to have.',
})

const { data: posts, error } = await usePosts()
const { data: site } = await useFetch<Site>('/api/site')
const { isSorted } = useSorted()

const lists = computed(() =>
  (['do', 'have'] as const).map((kind) => {
    const all = posts.value.filter((post) => post.kind === kind)
    return { kind, all, imageId: all.find((post) => post.imageId)?.imageId }
  }),
)
const toDo = computed(() => lists.value[0]!.all)
const toHave = computed(() => lists.value[1]!.all)
const sortedCount = computed(() => posts.value.filter((post) => isSorted(post.slug)).length)
</script>

<template>
  <div>
    <VoyageHero
      :image-id="site?.heroImageId ?? null"
      :done="posts.length ? sortedCount / posts.length : 0"
    />

    <WallText v-if="error" heading="The list won't load right now">
      <p>Try again in a minute.</p>
    </WallText>
    <WallText v-else-if="!posts.length" heading="Nothing on the wall yet">
      <p>The first picture goes up soon.</p>
    </WallText>

    <template v-else>
      <section v-if="toDo.length" class="first">
        <h2 class="sr-only">Things to do</h2>
        <PostGrid :posts="toDo.slice(0, 8)" :across="4" />
      </section>

      <section v-if="toHave.length">
        <WallText heading="Things to have">
          <p>Not just what a grown man needs to do. What he needs to have.</p>
          <UiButton as-child variant="outline">
            <NuxtLink to="/have">See all {{ toHave.length }}</NuxtLink>
          </UiButton>
        </WallText>
        <PostGrid :posts="toHave.slice(0, 6)" :across="3" />
      </section>

      <BothLists :lists="lists" />

      <WallText id="sorted" :heading="`${sortedCount} of ${posts.length} sorted`">
        <p>Seal things as you sort them. The more you seal, the more sail she carries.</p>
        <p class="note">Your seals stay on this device.</p>
      </WallText>
    </template>
  </div>
</template>

<style scoped>
.first {
  padding-top: clamp(3rem, 7vw, 6rem);
}

.text .note {
  font-size: 1.0625rem;
  font-style: italic;
}
</style>
