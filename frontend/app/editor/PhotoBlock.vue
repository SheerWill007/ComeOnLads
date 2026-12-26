<script setup lang="ts">
import { nodeViewProps } from '@tiptap/vue-3'
import BlockFrame from './BlockFrame.vue'

const props = defineProps(nodeViewProps)
const imageId = computed(() => props.node.attrs.imageId as string)
const alt = ref('')
const problem = ref('')

onMounted(async () => {
  alt.value = (await $fetch<Image>(`/api/images/${imageId.value}/details`).catch(() => undefined))?.alt ?? ''
})

async function describe() {
  problem.value = ''
  await $fetch(`/api/images/${imageId.value}/details`, { method: 'PUT', body: { alt: alt.value } }).catch(
    (error) => (problem.value = errorMessage(error)),
  )
}
</script>

<template>
  <BlockFrame name="Photo" :selected="selected" @remove="deleteNode()">
    <img :src="drawingUrl(imageId, true)" :alt="alt">
    <UiInput
      :model-value="node.attrs.caption"
      placeholder="Caption (optional)"
      aria-label="Caption"
      maxlength="500"
      @update:model-value="updateAttributes({ caption: String($event) })"
    />
    <UiInput
      v-model="alt"
      placeholder="What it shows, for people who can't see it"
      aria-label="What the photo shows"
      maxlength="300"
      @change="describe"
    />
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
  </BlockFrame>
</template>

<style scoped>
img {
  max-height: 24rem;
  justify-self: center;
}
</style>
