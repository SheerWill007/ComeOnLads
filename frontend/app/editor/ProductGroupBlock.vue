<script setup lang="ts">
import { nodeViewProps } from '@tiptap/vue-3'
import BlockFrame from './BlockFrame.vue'

const props = defineProps(nodeViewProps)
const picker = useTemplateRef('picker')
const chosen = computed({
  get: () => (props.node.attrs.productIds as number[]).map((id) => ({ id })),
  set: (items) => props.updateAttributes({ productIds: items.map(({ id }) => id) }),
})
const name = useId()
</script>

<template>
  <BlockFrame
    :name="node.attrs.layout === 'table' ? 'Comparison' : 'Product group'"
    :selected="selected"
    @remove="deleteNode()"
  >
    <UiInput
      :model-value="node.attrs.heading"
      placeholder="Heading (optional)"
      aria-label="Heading"
      maxlength="200"
      @update:model-value="updateAttributes({ heading: String($event) })"
    />
    <fieldset>
      <legend class="sr-only">Show as</legend>
      <label v-for="(label, layout) in { cards: 'Cards', table: 'Comparison table' }" :key="layout" class="check">
        <input
          type="radio"
          :name="name"
          :checked="node.attrs.layout === layout"
          @change="updateAttributes({ layout })"
        >
        {{ label }}
      </label>
    </fieldset>
    <AdminItemList v-model="chosen" kind="products" />
    <UiButton type="button" variant="outline" size="sm" class="justify-self-start" @click="picker?.open()">
      Add a product
    </UiButton>
    <AdminItemPicker
      ref="picker"
      kind="products"
      :without="node.attrs.productIds"
      @pick="chosen = [...chosen, { id: $event }]"
    />
  </BlockFrame>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.75rem;
}
</style>
