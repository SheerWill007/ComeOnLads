<script setup lang="ts">
/** A link to the shop that sells something. Affiliate links always say so. */
defineProps<{ product: Purchase; small?: boolean }>()
</script>

<template>
  <span v-if="product.url" class="buy">
    <UiButton as-child :variant="small ? 'link' : 'default'" :size="small ? 'sm' : 'default'">
      <a
        :href="product.url"
        target="_blank"
        :rel="product.isAffiliate ? 'sponsored nofollow noopener' : 'noopener'"
        :aria-label="`Buy ${product.name}${product.merchant ? ` from ${product.merchant}` : ''}${product.isAffiliate ? ', affiliate link' : ''}, opens in a new tab`"
      >
        {{ product.merchant ? `Buy from ${product.merchant}` : 'Go to the shop' }}
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11.5 4.5M6 4.5h5.5V10" /></svg>
      </a>
    </UiButton>
    <span v-if="product.isAffiliate" class="quiet">Affiliate link</span>
  </span>
</template>

<style scoped>
.buy {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 0.9rem;
}

a {
  max-width: 100%;
  white-space: normal;
}

svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
}
</style>
