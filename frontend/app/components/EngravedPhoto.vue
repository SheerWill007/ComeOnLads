<script setup lang="ts">
defineProps<{ imageId: string; eager?: boolean }>()

const root = useTemplateRef('root')
const seen = ref(false)

// Touch screens have no cursor to bring the colour back, so scrolling does it.
onMounted(() => {
  if (matchMedia('(hover: hover)').matches) return
  const observer = new IntersectionObserver(
    ([entry]) => (seen.value = entry!.isIntersecting),
    { rootMargin: '-28% 0px -28% 0px' },
  )
  observer.observe(root.value!)
  onBeforeUnmount(() => observer.disconnect())
})
</script>

<template>
  <span ref="root" class="engraved" :class="{ seen }">
    <span class="etching">
      <img :src="photoUrl(imageId)" alt="" :loading="eager ? 'eager' : 'lazy'" decoding="async">
    </span>
    <img class="colour" :src="photoUrl(imageId)" alt="" loading="lazy" decoding="async">
  </span>
</template>

<style scoped>
.engraved {
  position: absolute;
  inset: 0;
  display: block;
  overflow: hidden;
  background: var(--paper);
}

img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/*
 * The photo sets how dark each spot is, soft stripes run across it, and heavy
 * contrast turns the two into lines that swell and thin like an engraver's cuts.
 */
.etching {
  position: absolute;
  inset: 0;
  background: #fff;
  filter: contrast(5.5);
  mix-blend-mode: multiply;
  opacity: 0.86;
}

.etching img {
  /* Squeezed to mid-tones, so even the darkest corner keeps some lines. */
  filter: grayscale(1) brightness(1.25) contrast(0.62);
}

.etching::after {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(28deg, #000 0, #fff 1.7px, #000 3.4px);
  content: '';
  mix-blend-mode: overlay;
}

/* The colour spreads out from the cursor. --reach is registered in main.css. */
.colour {
  mask-image: radial-gradient(
    circle at var(--x, 50%) var(--y, 50%),
    #000 calc(var(--reach) * 0.55),
    transparent var(--reach)
  );
  transition: --reach 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.seen .colour,
:is(a, .card):is(:hover, :focus-visible) .colour {
  --reach: 190%;
}

@media (prefers-reduced-motion: reduce) {
  .colour {
    transition: none;
  }
}
</style>
