<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Sections and categories' })
const { data: labels, error, refresh } = await useManagedLabels()
const { refresh: refreshMenu } = await useLabels()
const change = () => Promise.all([refresh(), refreshMenu()])
</script>

<template>
  <AdminShell heading="Sections and categories">
    <p v-if="error" class="problem" role="alert">These won't load right now. Try again in a minute.</p>
    <div class="lists">
      <AdminLabelManager
        kind="types"
        heading="Sections"
        hint="The kinds of article you publish. Each gets its own page and can sit in the menu."
        one="section"
        :counts="['article', 'articles']"
        :items="labels.types"
        @change="change"
      />
      <AdminLabelManager
        kind="categories"
        heading="Article categories"
        hint="What an article is about, whichever section it's in."
        one="category"
        :counts="['article', 'articles']"
        :items="labels.categories"
        @change="change"
      />
      <AdminLabelManager
        kind="product-categories"
        heading="Product categories"
        hint="How Essentials is arranged."
        one="category"
        :counts="['product', 'products']"
        :items="labels.productCategories"
        @change="change"
      />
      <AdminLabelManager
        kind="tags"
        heading="Tags"
        hint="New ones are made when you type them on an article."
        one="tag"
        :counts="['article', 'articles']"
        :items="labels.tags"
        @change="change"
      />
    </div>
  </AdminShell>
</template>

<style scoped>
.lists {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 32rem), 1fr));
  gap: 3.5rem clamp(2.5rem, 5vw, 5rem);
}
</style>
