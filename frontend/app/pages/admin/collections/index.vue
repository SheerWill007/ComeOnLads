<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Collections' })
</script>

<template>
  <AdminShell heading="Collections">
    <template #actions>
      <UiButton as-child><NuxtLink to="/admin/collections/new">New collection</NuxtLink></UiButton>
    </template>
    <AdminManageList kind="collections" group-name="Updated" :group-of="({ updatedAt }) => formatDate(updatedAt)">
      <template #empty>No collections yet. A collection is a set of products, such as a first toolkit.</template>
    </AdminManageList>
  </AdminShell>
</template>
