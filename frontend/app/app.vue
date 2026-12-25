<script setup lang="ts">
useHead({ titleTemplate: (title) => (title ? `${title} · ComeOnLads` : 'ComeOnLads') })

const { signedIn } = await useOwner()
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="var(--paint)" />
  <div class="page">
    <header class="top">
      <NuxtLink to="/" class="name">ComeOnLads</NuxtLink>
      <nav v-if="signedIn" aria-label="Your posts">
        <NuxtLink to="/admin/new">New post</NuxtLink>
        <NuxtLink to="/admin">Manage</NuxtLink>
      </nav>
    </header>
    <main>
      <NuxtPage />
    </main>
    <footer v-if="!signedIn && $route.path !== '/login'" class="bottom">
      <NuxtLink to="/login">Sign in</NuxtLink>
    </footer>
  </div>
</template>
