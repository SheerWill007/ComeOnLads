<script setup lang="ts">
import { nodeViewProps } from '@tiptap/vue-3'
import BlockFrame from './BlockFrame.vue'

const props = defineProps(nodeViewProps)
const picker = useTemplateRef('picker')
const { data: products } = useCatalogue('products')
const product = computed(() => products.value.find(({ id }) => id === props.node.attrs.productId))
</script>

<template>
  <BlockFrame name="Product" :selected="selected" @remove="deleteNode()">
    <div class="product">
      <img v-if="product?.image" :src="drawingUrl(product.image.id, true)" alt="">
      <div>
        <p class="name">{{ product ? nameOf(product) : 'This product has been deleted' }}</p>
        <p v-if="product" class="quiet">
          {{ product.url ? product.merchant || 'Has a shop link' : 'No shop link yet' }}<template v-if="standing(product) !== 'Published'">
            · {{ standing(product) }}, so readers won't see it</template>
        </p>
        <p class="actions">
          <button type="button" @click="picker?.open()">Change</button>
          <NuxtLink v-if="product" :to="`/admin/products/${product.id}`" target="_blank">Edit product</NuxtLink>
        </p>
      </div>
    </div>
    <UiTextarea
      :model-value="node.attrs.note"
      placeholder="Why it's in this article (optional). Without this, the product's own reason is shown."
      aria-label="Why it's in this article"
      maxlength="1000"
      @update:model-value="updateAttributes({ note: String($event) })"
    />
    <AdminItemPicker ref="picker" kind="products" @pick="updateAttributes({ productId: $event })" />
  </BlockFrame>
</template>

<style scoped>
.product {
  display: flex;
  gap: 1.25rem;
}

img {
  width: 6rem;
  height: 6rem;
  background: #fff;
  object-fit: contain;
}

.name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.3rem;
  line-height: 1.2;
}

button,
a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
  cursor: pointer;
}
</style>
