<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Products' })
const { data: labels } = await useManagedLabels()
const category = ({ categoryId }: ManagedItem) =>
  labels.value.productCategories.find(({ id }) => id === categoryId)?.name ?? 'No category'
</script>

<template>
  <AdminShell heading="Products">
    <template #actions>
      <UiButton as-child><NuxtLink to="/admin/products/new">New product</NuxtLink></UiButton>
    </template>
    <AdminManageList kind="products" group-name="Category" :group-of="category">
      <template #empty>No products yet. Add one once, then use it in as many articles as you like.</template>
    </AdminManageList>
  </AdminShell>
</template>
