<script setup lang="ts">
import type { createVoyage } from '~/three/voyage'

const props = defineProps<{
  /** The owner's own picture, hung in place of the ship. */
  imageId: string | null
  /** How much of the list is sorted, from 0 to 1. */
  done: number
}>()

const root = useTemplateRef('root')
const canvas = useTemplateRef('canvas')
const picture = useTemplateRef('picture')
const title = useTemplateRef('title')
const line = useTemplateRef('line')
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
    context = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'power1.inOut', duration: 1 },
          scrollTrigger: {
            trigger: root.value,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        })
        .to(picture.value, { scale: 0.56, yPercent: -2.2 }, 0)
        .to(title.value, { scale: 0.5, y: () => innerHeight * (innerWidth < 768 ? -0.085 : -0.045) }, 0)
        .to(line.value, { opacity: 1, y: 0, duration: 0.35 }, 0.65)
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
      <div ref="title" class="title">
        <h1>Come on, <span>lads.</span></h1>
      </div>
      <p ref="line" class="line">
        The things a grown man needs to do, and the things he needs to have.
      </p>
    </div>
  </section>
</template>

<style scoped>
/* The section is taller than the screen, and the stage stays put while it scrolls by. */
.voyage {
  height: 210svh;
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

.title {
  position: absolute;
  inset: auto 0 clamp(1.25rem, 4svh, 3rem);
  transform-origin: 50% 100%;
  color: var(--cream);
  text-align: center;
  will-change: transform;
}

h1 {
  font-size: min(15.6vw, 32svh);
  line-height: 0.92;
  letter-spacing: -0.025em;
  text-shadow: 0 0.02em 0.16em rgb(4 16 16 / 0.55);
}

.line {
  position: absolute;
  inset: auto 1.25rem clamp(0.9rem, 2.6svh, 2rem);
  color: var(--cream-dim);
  font-size: clamp(1.1rem, 1.6vw, 1.45rem);
  font-style: italic;
  text-align: center;
  opacity: 0;
  translate: 0 0;
  transform: translateY(0.75rem);
}

@media (max-width: 48rem) {
  h1 {
    font-size: min(24.5vw, 21svh);
  }

  h1 span {
    display: block;
  }
}

/* Without motion, start where the scroll would have ended. */
@media (prefers-reduced-motion: reduce) {
  .voyage {
    height: 100svh;
  }

  .picture {
    transform: translateY(-2.2%) scale(0.56);
  }

  .title {
    transform: translateY(-4.5svh) scale(0.5);
  }

  .line {
    opacity: 1;
    transform: none;
  }
}
</style>
