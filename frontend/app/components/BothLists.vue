<script setup lang="ts">
defineProps<{ lists: { kind: PostKind; imageId?: string | null }[] }>()

const root = useTemplateRef('root')
const motion = useMotion()

// The pictures drift inside their halves as the page moves.
onMounted(() => {
  const { gsap, still } = motion
  if (still) return
  const context = gsap.context(() => {
    gsap.fromTo(
      '.drift',
      { yPercent: -9 },
      {
        yPercent: 9,
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  }, root.value!)
  onBeforeUnmount(() => context.revert())
})
</script>

<template>
  <nav ref="root" aria-label="Both lists">
    <NuxtLink v-for="{ kind, imageId } in lists" :key="kind" :to="`/${kind}`" :class="kind">
      <span class="drift">
        <EngravedPhoto v-if="imageId" :image-id="imageId" />
      </span>
      <span class="label">To {{ kind }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: clamp(4rem, 9vw, 9rem);
  border-block: 0.7rem solid;
  border-color: #c79d50 transparent #72521f;
  box-shadow: 0 1.2rem 2.4rem rgb(0 0 0 / 0.45);
}

a {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  max-height: 86svh;
  width: 100%;
  overflow: hidden;
}

a + a {
  border-left: 0.7rem solid #96702f;
}

.drift {
  position: absolute;
  inset: -10% 0;
}

/* A sea chart for the things to do, and patterned steel for the things to have. */
.do .drift {
  background: var(--chart) center / cover var(--paper);
}

.have .drift {
  background: var(--damascus) center / cover #6d706c;
}

.label {
  position: relative;
  padding: 0.04em 0.34em 0.16em;
  border: 2px solid #6e5120;
  background: linear-gradient(100deg, #b98e42, #ecd08c 38%, #c69b4e 62%, #a87c34);
  box-shadow: 0 0.6rem 1.4rem rgb(0 0 0 / 0.5), inset 0 2px 0 rgb(255 255 255 / 0.5);
  color: #2a1c07;
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 7.5vw, 7rem);
  line-height: 1;
  letter-spacing: -0.02em;
  transition: scale 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
}

a:hover .label {
  scale: 1.05;
}

a:focus-visible {
  outline-offset: -8px;
}
</style>
