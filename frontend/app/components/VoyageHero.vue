<script setup lang="ts">
import type { createVoyage } from '~/three/voyage'

const props = defineProps<{
  /** The owner's own picture, hung in place of the ship. */
  imageId: string | null
  /** How much the visitor has sealed, from 0 to 1. */
  done: number
  title: string
  line: string
  text: string
}>()

// The lettering is as big as the title's length allows.
const letters = computed(() => Math.max(10, props.title.length))

const root = useTemplateRef('root')
const canvas = useTemplateRef('canvas')
const picture = useTemplateRef('picture')
const ready = ref(false)
const motion = useMotion()

let voyage: ReturnType<typeof createVoyage> = null
let gone = false
watch(() => props.done, (done) => voyage?.setDone(done))

onMounted(async () => {
  const { gsap, still } = motion
  let context: gsap.Context | undefined
  let observer: IntersectionObserver | undefined
  onBeforeUnmount(() => {
    gone = true
    observer?.disconnect()
    context?.revert()
    voyage?.dispose()
  })

  if (!still) {
    const size = (name: string) => () => Number(getComputedStyle(root.value!).getPropertyValue(name))
    context = gsap.context(() => {
      gsap.fromTo(
        picture.value,
        { scale: size('--picture'), yPercent: -5, y: 0 },
        {
          scale: size('--settled'),
          ease: 'none',
          scrollTrigger: {
            trigger: root.value,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        },
      )
    })
  }

  if (!canvas.value) return
  const { createVoyage } = await import('~/three/voyage')
  if (gone || !canvas.value) return
  voyage = createVoyage(canvas.value)
  if (!voyage) return
  voyage.setDone(props.done)
  ready.value = true
  if (still) return
  observer = new IntersectionObserver(([entry]) => {
    if (entry!.isIntersecting) voyage?.play()
    else voyage?.pause()
  })
  observer.observe(canvas.value)
})
</script>

<template>
  <section ref="root" class="voyage">
    <div class="stage">
      <div ref="picture" class="picture">
        <img v-if="imageId" :src="photoUrl(imageId)" alt="" fetchpriority="high">
        <canvas v-else ref="canvas" :class="{ ready }" aria-hidden="true" />
        <div class="varnish" />
        <div class="moulding gilt" />
      </div>
      <div class="caption">
        <h1 :style="{ '--letters': letters }">{{ title }}</h1>
        <p class="motto">{{ line }}</p>
        <p v-if="text">{{ text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The section is taller than the screen, and the stage stays put while it scrolls by. */
.voyage {
  /* How big the ship is before scrolling, and after. */
  --picture: 0.57;
  --settled: 0.53;
  height: 135svh;
  margin-top: calc(var(--header) * -1);
}

.stage {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
}

.picture {
  position: absolute;
  inset: 0;
  /* Already hanging in its frame, with the film playing around it. */
  transform: translateY(-5%) scale(var(--picture));
  transform-origin: 50% 36%;
  /* What shows until the ship is painted, or if it can't be. */
  background: linear-gradient(#26474f, #a9b7a4 48%, #1d5353 52%, #08272b);
  will-change: transform;
}

.picture > canvas,
.picture > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

canvas {
  opacity: 0;
  transition: opacity 1.1s ease-out;
}

canvas.ready {
  opacity: 1;
}

/* Canvas weave, and shade where the lettering and the menu sit. */
.varnish {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgb(6 20 20 / 0.5), transparent 18%, transparent 56%, rgb(5 18 19 / 0.74)),
    var(--linen);
}

.moulding {
  --size: clamp(1.6rem, 3.4vmax, 3.4rem);
  position: absolute;
  inset: calc(var(--size) * -1);
}

.caption {
  position: absolute;
  inset: auto 1.25rem clamp(0.9rem, 2.6svh, 2rem);
  color: var(--cream-dim);
  font-size: clamp(1.1rem, 1.4vw, 1.3rem);
  text-align: center;
}

h1 {
  margin-bottom: 0.12em;
  color: var(--cream);
  font-size: max(2.4rem, min(calc(118vw / var(--letters)), 13.5svh));
  line-height: 0.95;
  letter-spacing: -0.025em;
  text-shadow: 0 0.02em 0.16em rgb(4 16 16 / 0.55);
}

.motto {
  color: var(--cream);
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 2.6vw, 2.3rem);
  line-height: 1.2;
}

@media (max-width: 48rem) {
  .voyage {
    --picture: 0.52;
    --settled: 0.5;
  }

  /* Leaves room for the button that pauses the film. */
  .caption {
    bottom: 4.25rem;
  }

  h1 {
    font-size: max(2.4rem, min(calc(185vw / var(--letters)), 13.5svh));
  }
}

/* Without motion, start where the scroll would have ended. */
@media (prefers-reduced-motion: reduce) {
  .voyage {
    height: 100svh;
  }

  .picture {
    transform: translateY(-5%) scale(var(--settled));
  }
}
</style>
