<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Articles' })
const { data: labels } = await useManagedLabels()
const section = ({ typeId }: ManagedItem) => labels.value.types.find(({ id }) => id === typeId)?.name ?? ''
</script>

<template>
  <AdminShell heading="Articles">
    <template #actions>
      <UiButton as-child><NuxtLink to="/admin/articles/new">New article</NuxtLink></UiButton>
    </template>
    <AdminManageList kind="articles" group-name="Section" :group-of="section">
      <template #empty>No articles yet. The first one is yours.</template>
    </AdminManageList>
  </AdminShell>
</template>
