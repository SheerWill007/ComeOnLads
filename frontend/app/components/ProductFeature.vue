<script setup lang="ts">
/** A product inside an article: what it is, why it's there and where to get it. */
defineProps<{ product: Product; note?: string }>()
</script>

<template>
  <aside :aria-label="`Recommended: ${product.name}`">
    <MountedPhoto class="picture" :image="product.image" :name="product.name" sizes="16rem" whole :fallback-alt="product.name" />
    <div class="words">
      <p v-if="!product.isPublic" class="problem">Draft: readers won't see this until you publish it.</p>
      <h3><NuxtLink :to="`/products/${product.slug}`">{{ product.name }}</NuxtLink></h3>
      <p v-if="product.summary">{{ product.summary }}</p>
      <p v-if="note || product.reason" class="reason">{{ note || product.reason }}</p>
      <p v-if="product.price" class="price">
        {{ formatPrice(product.price, product.currency) }}
        <span v-if="product.priceCheckedOn" class="quiet">when checked on {{ formatDate(product.priceCheckedOn) }}</span>
      </p>
      <BuyLink :product="product" />
    </div>
    <ProductAlternatives class="others" :alternatives="product.alternatives" />
  </aside>
</template>

<style scoped>
aside {
  --shape: 1;
  display: grid;
  grid-template-columns: 13rem minmax(0, 1fr);
  gap: 1.5rem 2rem;
  padding: 1.5rem;
  border: 1px solid var(--border);
  background: var(--background);
  font-size: 1.125rem;
  line-height: 1.5;
}

.picture {
  align-self: start;
}

.words {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 0.65rem;
}

h3 a:hover {
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
  text-decoration-thickness: 1px;
}

.reason {
  white-space: pre-line;
}

.price {
  font-weight: 600;
}

.price .quiet {
  font-weight: 400;
}

.others {
  grid-column: 1 / -1;
}

@media (max-width: 40rem) {
  aside {
    grid-template-columns: minmax(0, 1fr);
  }

  .picture {
    width: 11rem;
  }
}
</style>
