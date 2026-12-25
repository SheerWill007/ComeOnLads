<script setup lang="ts">
/** Products side by side. Rows that would be empty for all of them are left out. */
const props = defineProps<{ products: Product[]; caption: string }>()
const has = (test: (product: Product) => unknown) => props.products.some(test)
</script>

<template>
  <div class="scroll" role="region" :aria-label="caption || 'Comparison'" tabindex="0">
    <table>
      <caption class="sr-only">{{ caption || 'Comparison' }}</caption>
      <thead>
        <tr>
          <td />
          <th v-for="product in products" :key="product.id" scope="col">
            <MountedPhoto class="picture" :image="product.image" :name="product.name" sizes="11rem" whole />
            <NuxtLink :to="`/products/${product.slug}`">{{ product.name }}</NuxtLink>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="has((each) => each.summary)">
          <th scope="row">In short</th>
          <td v-for="product in products" :key="product.id">{{ product.summary || '–' }}</td>
        </tr>
        <tr v-if="has((each) => each.reason)">
          <th scope="row">Why this one</th>
          <td v-for="product in products" :key="product.id">{{ product.reason || '–' }}</td>
        </tr>
        <tr v-if="has((each) => each.features.length)">
          <th scope="row">Features</th>
          <td v-for="product in products" :key="product.id">
            <ul v-if="product.features.length">
              <li v-for="feature in product.features" :key="feature">{{ feature }}</li>
            </ul>
            <template v-else>–</template>
          </td>
        </tr>
        <tr v-if="has((each) => each.price)">
          <th scope="row">Price</th>
          <td v-for="product in products" :key="product.id">
            {{ product.price ? formatPrice(product.price, product.currency) : '–' }}
          </td>
        </tr>
        <tr v-if="has((each) => each.url)">
          <th scope="row">Where</th>
          <td v-for="product in products" :key="product.id"><BuyLink :product="product" small /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.scroll {
  overflow-x: auto;
  border: 1px solid var(--border);
  background: var(--background);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 1.1rem;
  line-height: 1.4;
}

th,
td {
  min-width: 11rem;
  padding: 0.9rem 1.1rem;
  border-top: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

thead > tr > * {
  border-top: 0;
}

thead th {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 400;
  line-height: 1.15;
}

tbody th,
thead td {
  min-width: 7rem;
  color: var(--muted-foreground);
  font-weight: 400;
  font-style: italic;
}

.picture {
  --shape: 1;
  width: 8.5rem;
  margin-bottom: 0.75rem;
}

li {
  padding-left: 1rem;
  text-indent: -1rem;
}

li::before {
  content: '– ';
}
</style>
