<script setup lang="ts">
useHead({
  titleTemplate: (title) => (title ? `${title} · ComeOnLads` : 'ComeOnLads: A Better Way to Live'),
})

const route = useRoute()
const [{ signedIn }, { data: labels }] = await Promise.all([useOwner(), useLabels()])
const { seals } = useSeals()

const sections = computed(() =>
  labels.value.types
    .filter((type) => type.inMenu)
    .map(({ name, slug }) => ({ label: name, to: `/${slug}` })),
)
const tabs = computed(() => [
  { label: 'Home', to: '/' },
  ...sections.value.slice(0, 1),
  { label: 'Essentials', to: '/essentials' },
  ...sections.value.slice(1),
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
  <ShipLoader />
  <div class="room">
    <a class="skip" href="#main">Skip to the page</a>
    <header :class="{ solid: scrolled || route.path !== '/', open: menuOpen }" @keydown.esc="menuOpen = false">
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
        <NuxtLink class="icon" to="/search">
          <span class="sr-only">Search</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </NuxtLink>
        <NuxtLink v-if="signedIn" class="icon" to="/admin">
          <span class="sr-only">Dashboard</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6z" />
          </svg>
        </NuxtLink>
        <NuxtLink v-if="seals.length" class="icon" to="/sorted">
          <span class="sr-only">Sorted so far: </span>
          <span class="count">{{ seals.length }}</span>
        </NuxtLink>
      </div>
    </header>

    <main id="main" tabindex="-1">
      <NuxtPage />
    </main>

    <footer>
      <div class="panels">
        <div class="motto">
          <p class="name">ComeOnLads</p>
          <p>Learn what matters. Know what is worth owning. Become better at living.</p>
        </div>
        <nav aria-label="Read">
          <h2>Read</h2>
          <NuxtLink v-for="{ label, to } in sections" :key="to" :to="to">{{ label }}</NuxtLink>
        </nav>
        <nav aria-label="Own">
          <h2>Own</h2>
          <NuxtLink to="/essentials">Essentials</NuxtLink>
          <NuxtLink to="/collections">Collections</NuxtLink>
          <NuxtLink to="/affiliate-disclosure">Affiliate links</NuxtLink>
        </nav>
        <nav aria-label="Find">
          <h2>Find</h2>
          <NuxtLink to="/search">Search</NuxtLink>
          <NuxtLink to="/sorted">What you've sorted</NuxtLink>
          <NuxtLink :to="signedIn ? '/admin' : '/login'">{{ signedIn ? 'Dashboard' : 'Sign in' }}</NuxtLink>
        </nav>
      </div>
      <div class="credit">
        <span>© ComeOnLads</span>
        <p>
          Designed and developed for better living by <a href="https://willx.tech">willx.tech</a>
        </p>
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

header.solid,
header.open {
  background: color-mix(in oklch, var(--wall-deep) 94%, transparent);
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

.skip {
  position: absolute;
  z-index: 30;
  top: -10rem;
  left: 1rem;
  padding: 0.75rem 1.25rem;
  background: var(--brass);
  color: var(--ink);
}

.skip:focus {
  top: 1rem;
}

main:focus {
  outline: none;
}

.count {
  display: grid;
  place-items: center;
  min-width: 1.85rem;
  height: 1.85rem;
  padding-inline: 0.35rem;
  border: 2px solid oklch(0.52 0.17 27);
  border-radius: 1rem;
  background: var(--wax);
  font-size: 1rem;
  font-weight: 600;
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1;
}

.menu {
  display: none;
  margin-left: -0.6rem;
}

/* Panelling along the foot of the wall. */
footer {
  border-top: 0.9rem solid #5a3220;
  background:
    linear-gradient(rgb(0 0 0 / 0.55), transparent 0.6rem),
    repeating-linear-gradient(90deg, rgb(0 0 0 / 0.4) 0 2px, rgb(255 220 180 / 0.07) 2px 4px, transparent 4px 13.6rem),
    repeating-linear-gradient(3deg, rgb(0 0 0 / 0.09) 0 2px, transparent 2px 9px),
    #3b1f13;
  box-shadow: inset 0 1px 0 rgb(255 220 180 / 0.2), 0 -0.6rem 1.4rem rgb(0 0 0 / 0.32);
}

footer > div {
  width: min(100% - 2 * var(--edge), 80rem);
  margin-inline: auto;
  color: #ecd9bd;
}

.panels {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr));
  gap: 2.5rem;
  padding-block: 4rem 3rem;
}

.motto {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}

.motto > p:last-child {
  max-width: 28ch;
}

.panels nav {
  display: grid;
  align-content: start;
  justify-items: start;
}

.panels h2 {
  color: var(--brass);
  font-family: var(--font-sans);
  font-size: 1.1rem;
  font-style: italic;
  letter-spacing: 0;
}

.credit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 1.6rem;
  padding-block: 1.25rem 2rem;
  border-top: 1px solid rgb(255 220 180 / 0.18);
}

footer a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

footer a:hover {
  text-decoration: underline;
}

.credit p {
  margin-left: auto;
  font-style: italic;
}

.credit a {
  text-decoration: underline;
}

@media (max-width: 56rem) {
  .credit p {
    width: 100%;
  }

  .panels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .motto {
    grid-column: 1 / -1;
  }

  header .name {
    justify-self: center;
  }

  .menu {
    display: inline-grid;
  }

  header nav {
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

  header nav :deep(.tabs) {
    flex-direction: column;
  }

  header nav :deep(.marker) {
    display: none;
  }

  header nav :deep(a) {
    padding-inline: 0;
  }

  header nav :deep(.router-link-exact-active) {
    color: var(--brass);
  }
}
</style>
