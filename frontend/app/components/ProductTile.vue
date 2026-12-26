<script setup lang="ts">
/** A product in a grid. The words lead to its page, and the button to the shop. */
withDefaults(defineProps<{ product: Product & { note?: string }; level?: 'h2' | 'h3' }>(), {
  level: 'h3',
})
</script>

<template>
  <article>
    <NuxtLink :to="`/products/${product.slug}`" tabindex="-1" aria-hidden="true">
      <MountedPhoto :image="product.image" :name="product.name" sizes="(max-width: 40rem) 92vw, 20rem" whole />
    </NuxtLink>
    <component :is="level" class="name">
      <NuxtLink :to="`/products/${product.slug}`">{{ product.name }}</NuxtLink>
    </component>
    <p v-if="product.note || product.summary">{{ product.note || product.summary }}</p>
    <p v-if="product.price" class="price">{{ formatPrice(product.price, product.currency) }}</p>
    <BuyLink :product="product" small />
  </article>
</template>

<style scoped>
article {
  --shape: 1;
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 0.45rem;
}

article > a {
  width: 100%;
  margin-bottom: 0.6rem;
}

.name {
  font-family: var(--font-sans);
  font-weight: 700;
  font-size: 1.3rem;
  line-height: 1.15;
}

.name a:hover {
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
  text-decoration-thickness: 1px;
}

.price {
  font-weight: 600;
}
</style>
