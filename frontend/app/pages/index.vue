<script setup lang="ts">
useHead({ title: 'ComeOnLads' })

const { data } = await useFetch<{ status: string }>('/api/health')
</script>

<template>
  <main>
    <h1>ComeOnLads</h1>
    <p>Backend: {{ data?.status ?? 'unreachable' }}</p>
  </main>
</template>
