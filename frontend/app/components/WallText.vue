<script setup lang="ts">
defineProps<{ heading: string }>()

const words = useTemplateRef('words')
const motion = useMotion()

// The heading rises into place the first time it's scrolled to.
onMounted(() => {
  const { gsap, still } = motion
  if (still) return
  const rise = gsap.from(words.value, {
    yPercent: 108,
    duration: 1,
    ease: 'power3.out',
    scrollTrigger: { trigger: words.value!.parentElement, start: 'top 88%', once: true },
  })
  onBeforeUnmount(() => rise.revert())
})
</script>

<template>
  <div class="text">
    <h2><span ref="words">{{ heading }}</span></h2>
    <slot />
  </div>
</template>

<style scoped>
.text {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 1.25rem;
  min-height: 22rem;
  padding: 5rem var(--edge);
  text-align: center;
}

h2 {
  overflow: clip;
  padding: 0.05em 0.1em 0.16em;
  font-size: clamp(2.75rem, 6.5vw, 5.75rem);
  line-height: 1.02;
}

h2 span {
  display: block;
}

.text :deep(p) {
  max-width: 38ch;
  color: var(--muted-foreground);
  font-size: 1.25rem;
  text-wrap: balance;
}
</style>
