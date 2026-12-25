<script setup lang="ts">
defineProps<{ alternatives: Alternative[] }>()
const TIERS = { budget: 'Budget', 'mid-range': 'Mid-range', premium: 'Premium' }
</script>

<template>
  <ul v-if="alternatives.length" aria-label="Alternatives">
    <li v-for="other in alternatives" :key="other.id">
      <span class="kicker">{{ TIERS[other.tier] }}</span>
      <NuxtLink :to="`/products/${other.slug}`" class="name">{{ other.name }}</NuxtLink>
      <span v-if="other.price">{{ formatPrice(other.price, other.currency) }}</span>
      <BuyLink :product="other" small />
    </li>
  </ul>
</template>

<style scoped>
ul {
  border-top: 1px solid var(--border);
}

li {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0 1.25rem;
  min-height: 3.25rem;
  border-bottom: 1px solid var(--border);
}

.name:hover {
  text-decoration: underline;
}

@media (max-width: 48rem) {
  li {
    grid-template-columns: minmax(0, 1fr) auto;
    padding-block: 0.6rem;
  }

  .kicker {
    grid-column: 1 / -1;
  }
}
</style>
