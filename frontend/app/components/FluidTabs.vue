<script setup lang="ts">
/*
 * Watermelon UI's fluid tabs (MIT, ui.watermelon.sh), rewritten for Vue as
 * links: a marker slides to the page you're on, and its label comes into focus.
 */
const props = defineProps<{ tabs: { label: string; to: string }[] }>()

const route = useRoute()
const bar = useTemplateRef('bar')
const marker = useTemplateRef('marker')
const motion = useMotion()
// A product or collection belongs under Essentials, and an article under its section.
const here = computed(() => route.path.replace(/^\/(products|collections)\b/, '/essentials'))
const current = computed(() =>
  props.tabs.findIndex(({ to }) => here.value === to || (to !== '/' && here.value.startsWith(`${to}/`))),
)

function place(slide: boolean) {
  const { gsap, still } = motion
  const tab = bar.value?.querySelectorAll('a')[current.value]
  if (!tab) {
    gsap.set(marker.value, { opacity: 0 })
    return
  }
  const to = { x: tab.offsetLeft, width: tab.offsetWidth, opacity: 1 }
  if (!slide || still) {
    gsap.set(marker.value, to)
    return
  }
  gsap.to(marker.value, { ...to, duration: 0.7, ease: 'elastic.out(1, 0.75)' })
  gsap.fromTo(
    tab,
    { filter: 'blur(3px)' },
    { filter: 'blur(0px)', duration: 0.35, clearProps: 'filter' },
  )
}

onMounted(async () => {
  await document.fonts.ready
  place(false)
})
watch([current, () => props.tabs.length], () => nextTick(() => place(true)))
</script>

<template>
  <div ref="bar" class="tabs">
    <span ref="marker" class="marker" />
    <NuxtLink v-for="{ label, to } in tabs" :key="to" :to="to">{{ label }}</NuxtLink>
  </div>
</template>

<style scoped>
.tabs {
  position: relative;
  display: flex;
}

.marker {
  position: absolute;
  inset: 0.3rem auto 0.3rem 0;
  border: 1px solid color-mix(in oklch, var(--brass) 75%, transparent);
  background: color-mix(in oklch, var(--wall-deep) 55%, transparent);
  opacity: 0;
}

a {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding-inline: 1rem;
  text-decoration: none;
}

a:hover {
  color: var(--brass);
}
</style>
