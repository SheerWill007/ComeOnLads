<script setup lang="ts">
/** A collection's whole page. The preview in the dashboard draws it with this too. */
defineProps<{ collection: Collection }>()
const { signedIn } = await useOwner()
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head">
        <p class="kicker"><NuxtLink to="/collections">Collections</NuxtLink></p>
        <h1>{{ collection.title }}</h1>
        <p v-if="collection.summary">{{ collection.summary }}</p>
        <NuxtLink v-if="signedIn" class="quiet underline" :to="`/admin/collections/${collection.id}`">Edit</NuxtLink>
      </header>
      <div v-if="collection.intro" class="intro">
        <p v-for="(text, index) in paragraphs(collection.intro)" :key="index">{{ text }}</p>
      </div>
      <AffiliateNote v-if="collection.products.some(hasAffiliateLink)" />
      <ol>
        <li v-for="product in collection.products" :key="product.id">
          <ProductFeature :product="product" :note="product.note" />
        </li>
      </ol>
      <p v-if="!collection.products.length">Nothing is in this collection yet.</p>
    </div>
  </div>
</template>

<style scoped>
.kicker {
  font-size: 1.15rem;
}

.intro {
  display: grid;
  gap: 1rem;
  max-width: 42rem;
  padding-bottom: 2rem;
  font-size: 1.3rem;
  line-height: 1.6;
}

ol {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 34rem), 1fr));
  align-items: start;
  gap: 1.75rem;
  margin-top: 2rem;
}
</style>
