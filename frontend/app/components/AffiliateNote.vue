<script setup lang="ts">
/** Tells readers about affiliate links before they reach any. */
const { data: site } = await useSite()
</script>

<template>
  <p v-if="site.disclosure" class="quiet">
    {{ site.disclosure }} <NuxtLink to="/affiliate-disclosure">How this works</NuxtLink>
  </p>
</template>

<style scoped>
p {
  max-width: 62ch;
  font-size: 1.05rem;
  font-style: italic;
  line-height: 1.45;
}

a {
  white-space: nowrap;
}
</style>
