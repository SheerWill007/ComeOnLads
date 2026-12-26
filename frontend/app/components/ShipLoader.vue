<script setup lang="ts">
import type { createVoyage } from '~/three/voyage'

/*
 * The screen between pages: a tall ship at sea, painted as you watch. She sets
 * more sail as the visitor seals more things. A painted still stands in until
 * she's ready, or where she can't be drawn.
 */
const COVER = 220
/** The least time she's in view, in milliseconds. Any less and she'd only flash by. */
const LINGER = 1200
const UNCOVER = 450
/** Past this, give the page back rather than trap anyone behind a slow connection. */
const PATIENCE = 12_000

const nuxtApp = useNuxtApp()
const router = useRouter()
const motion = useMotion()
const { seals } = useSeals()
const canvas = useTemplateRef('canvas')
const shown = ref(false)
const ready = ref(false)

let voyage: ReturnType<typeof createVoyage> = null
let preparing: Promise<void> | undefined
let since = 0
let timer: ReturnType<typeof setTimeout>

// A dozen sealed things put every sail up.
const sails = computed(() => Math.min(1, seals.value.length / 12))
watch(sails, (done) => voyage?.setDone(done))

const isDashboard = (path: string) => path === '/admin' || path.startsWith('/admin/')

function prepare() {
  preparing ??= import('~/three/voyage').then(({ createVoyage }) => {
    if (!canvas.value) return
    voyage = createVoyage(canvas.value)
    if (!voyage) return
    voyage.setDone(sails.value)
    ready.value = true
    if (shown.value) voyage.play()
  })
}

function show() {
  clearTimeout(timer)
  if (!shown.value) since = performance.now()
  shown.value = true
  voyage?.play()
  timer = setTimeout(hide, PATIENCE)
}

function hide() {
  if (!shown.value) return
  clearTimeout(timer)
  timer = setTimeout(
    () => {
      shown.value = false
      timer = setTimeout(() => voyage?.pause(), UNCOVER)
    },
    Math.max(0, since + LINGER - performance.now()),
  )
}

onMounted(() => {
  // Anyone who asked for less motion goes straight to the page.
  if (motion.still) return

  const stop = [
    router.beforeEach(async (to, from) => {
      // The back button should be instant. By now it has already changed the
      // address, which a click hasn't.
      const wentBack = location.pathname === to.path
      if (wentBack || to.path === from.path || isDashboard(to.path)) return
      show()
      // The page changes behind her, not in front of the visitor.
      await new Promise((resolve) => setTimeout(resolve, COVER))
    }),
    router.afterEach((_to, _from, failure) => {
      if (failure) hide()
    }),
    router.onError(hide),
    nuxtApp.hook('page:finish', hide),
  ]

  // Get her ready once the page has what it needs, except where every byte counts.
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 1500))
  const later = () => idle(() => !isDashboard(router.currentRoute.value.path) && prepare())
  if (!connection?.saveData) {
    if (document.readyState === 'complete') later()
    else addEventListener('load', later, { once: true })
    stop.push(router.afterEach((to) => void (isDashboard(to.path) || later())))
  }

  onBeforeUnmount(() => {
    removeEventListener('load', later)
    stop.forEach((off) => off())
    clearTimeout(timer)
    voyage?.dispose()
  })
})
</script>

<template>
  <div class="loader" :class="{ shown }" aria-hidden="true">
    <picture>
      <source media="(max-aspect-ratio: 1 / 1)" srcset="/ship-tall.jpg">
      <img src="/ship.jpg" alt="" fetchpriority="low" decoding="async">
    </picture>
    <canvas ref="canvas" :class="{ ready }" />
    <div class="varnish" />
    <p>ComeOnLads</p>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  z-index: 40;
  inset: 0;
  visibility: hidden;
  background: linear-gradient(#26474f, #a9b7a4 48%, #1d5353 52%, #08272b);
  opacity: 0;
  transition: opacity 0.45s ease-in, visibility 0s 0.45s;
}

.shown {
  visibility: visible;
  opacity: 1;
  transition: opacity 0.22s ease-out;
}

img,
canvas {
  position: absolute;
  width: 100%;
  max-width: none;
  height: 100%;
  object-fit: cover;
}

canvas {
  opacity: 0;
}

.ready {
  opacity: 1;
}

/* Canvas weave, and shade where the name sits. */
.varnish {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgb(6 20 20 / 0.35), transparent 18%, transparent 60%, rgb(5 18 19 / 0.7)),
    var(--linen);
}

p {
  position: absolute;
  inset: auto 0 clamp(1.5rem, 6svh, 3.5rem);
  color: var(--cream);
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(1.95rem, 3.5vw, 2.8rem);
  letter-spacing: -0.02em;
  line-height: 1;
  text-align: center;
}
</style>
