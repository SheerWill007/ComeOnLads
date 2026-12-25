<script setup lang="ts">
useHead({ titleTemplate: (title) => (title ? `${title} · ComeOnLads` : 'ComeOnLads') })

const route = useRoute()
const { signedIn } = await useOwner()
const { data: posts } = await usePosts()
const { isSorted } = useSorted()
const sortedCount = computed(() => posts.value.filter((post) => isSorted(post.slug)).length)

const tabs = computed(() => [
  { label: 'Home', to: '/' },
  { label: 'To do', to: '/do' },
  { label: 'To have', to: '/have' },
  ...(signedIn.value ? [{ label: 'New post', to: '/admin/new' }] : []),
])

const menuOpen = ref(false)
watch(() => route.fullPath, () => (menuOpen.value = false))

const scrolled = ref(false)
onMounted(() => {
  const check = () => (scrolled.value = scrollY > 24)
  check()
  addEventListener('scroll', check, { passive: true })
  onBeforeUnmount(() => removeEventListener('scroll', check))
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="var(--brass)" />
  <div class="room">
    <header :class="{ scrolled, open: menuOpen }" @keydown.esc="menuOpen = false">
      <button
        class="icon menu"
        type="button"
        aria-controls="links"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <span class="sr-only">Menu</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path :d="menuOpen ? 'M5 5l14 14M19 5L5 19' : 'M3 9h18M3 15h18'" />
        </svg>
      </button>

      <NuxtLink to="/" class="name">ComeOnLads</NuxtLink>

      <nav id="links" aria-label="Main"><FluidTabs :tabs="tabs" /></nav>

      <div class="icons">
        <NuxtLink class="icon" :to="signedIn ? '/admin' : '/login'">
          <span class="sr-only">{{ signedIn ? 'Manage your posts' : 'Sign in' }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6z" />
          </svg>
        </NuxtLink>
        <NuxtLink class="icon" to="/#sorted">
          <span class="sr-only">Sorted so far: </span>
          <span class="count" :class="{ some: sortedCount }">{{ sortedCount }}</span>
        </NuxtLink>
      </div>
    </header>

    <main>
      <NuxtPage />
    </main>

    <footer>
      <div>
        <span>© ComeOnLads</span>
        <NuxtLink to="/do">To do</NuxtLink>
        <NuxtLink to="/have">To have</NuxtLink>
        <NuxtLink v-if="!signedIn" to="/login">Sign in</NuxtLink>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.room {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
}

main {
  flex: 1;
}

header {
  position: sticky;
  z-index: 20;
  top: 0;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--header);
  padding-inline: var(--edge);
  transition: background-color 0.3s, box-shadow 0.3s;
}

header.scrolled,
header.open {
  background: color-mix(in oklch, var(--wall-deep) 90%, transparent);
  box-shadow: 0 1px 0 color-mix(in oklch, var(--brass) 40%, transparent);
  backdrop-filter: blur(10px);
}

.name {
  justify-self: start;
  font-family: var(--font-display);
  font-size: 1.95rem;
  line-height: 1;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.icons {
  display: flex;
  justify-self: end;
  margin-right: -0.6rem;
}

.icon {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  cursor: pointer;
}

.icon:hover {
  color: var(--brass);
}

.icon svg {
  width: 1.45rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
}

.count {
  display: grid;
  place-items: center;
  min-width: 1.85rem;
  height: 1.85rem;
  padding-inline: 0.35rem;
  border: 1.5px dashed currentColor;
  border-radius: 1rem;
  font-size: 1rem;
  font-weight: 600;
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1;
}

.count.some {
  border: 2px solid oklch(0.52 0.17 27);
  background: var(--wax);
  color: var(--cream);
}

.menu {
  display: none;
  margin-left: -0.6rem;
}

/* Panelling along the foot of the wall. */
footer {
  margin-top: 6rem;
  border-top: 0.9rem solid #5a3220;
  background:
    linear-gradient(rgb(0 0 0 / 0.55), transparent 0.6rem),
    repeating-linear-gradient(90deg, rgb(0 0 0 / 0.4) 0 2px, rgb(255 220 180 / 0.07) 2px 4px, transparent 4px 13.6rem),
    repeating-linear-gradient(3deg, rgb(0 0 0 / 0.09) 0 2px, transparent 2px 9px),
    #3b1f13;
  box-shadow: inset 0 1px 0 rgb(255 220 180 / 0.2), 0 -0.6rem 1.4rem rgb(0 0 0 / 0.32);
}

footer div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1.6rem;
  padding: 3.5rem var(--edge) 2.5rem;
  color: #ecd9bd;
}

footer a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

footer a:hover {
  text-decoration: underline;
}

@media (max-width: 56rem) {
  .name {
    justify-self: center;
  }

  .menu {
    display: inline-grid;
  }

  nav {
    position: absolute;
    inset: 100% 0 auto;
    display: none;
    padding: 0.5rem var(--edge) 1.5rem;
    background: var(--wall-deep);
    box-shadow: 0 1px 0 color-mix(in oklch, var(--brass) 40%, transparent);
    font-size: 1.5rem;
  }

  .open nav {
    display: block;
  }

  nav :deep(.tabs) {
    flex-direction: column;
  }

  nav :deep(.marker) {
    display: none;
  }

  nav :deep(a) {
    padding-inline: 0;
  }

  nav :deep(.router-link-exact-active) {
    color: var(--brass);
  }
}
</style>
