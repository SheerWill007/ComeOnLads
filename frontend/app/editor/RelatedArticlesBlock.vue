<script setup lang="ts">
import { nodeViewProps } from '@tiptap/vue-3'
import BlockFrame from './BlockFrame.vue'

const props = defineProps(nodeViewProps)
const picker = useTemplateRef('picker')
const chosen = computed({
  get: () => (props.node.attrs.articleIds as number[]).map((id) => ({ id })),
  set: (items) => props.updateAttributes({ articleIds: items.map(({ id }) => id) }),
})
</script>

<template>
  <BlockFrame name="Related articles" :selected="selected" @remove="deleteNode()">
    <AdminItemList v-model="chosen" kind="articles" />
    <UiButton type="button" variant="outline" size="sm" class="justify-self-start" @click="picker?.open()">
      Add an article
    </UiButton>
    <AdminItemPicker
      ref="picker"
      kind="articles"
      :without="node.attrs.articleIds"
      @pick="chosen = [...chosen, { id: $event }]"
    />
  </BlockFrame>
</template>
