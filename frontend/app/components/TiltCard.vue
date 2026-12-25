<script setup lang="ts">
/*
 * Aceternity UI's 3D card, by way of Inspira UI's Vue version (both MIT).
 * Changed to ease with GSAP, ignore touch, and share the pointer's position
 * with whatever is inside through --x and --y.
 */
const card = useTemplateRef('card')
const motion = useMotion()
let turn: { x: (value: number) => void; y: (value: number) => void } | undefined

onMounted(() => {
  const { gsap, still } = motion
  if (still) return
  const ease = { duration: 0.5, ease: 'power3.out' }
  turn = {
    x: gsap.quickTo(card.value, 'rotationX', ease),
    y: gsap.quickTo(card.value, 'rotationY', ease),
  }
})

function move(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || !card.value) return
  const { left, top, width, height } = card.value.getBoundingClientRect()
  const x = (event.clientX - left) / width
  const y = (event.clientY - top) / height
  card.value.style.setProperty('--x', `${(x * 100).toFixed(1)}%`)
  card.value.style.setProperty('--y', `${(y * 100).toFixed(1)}%`)
  turn?.y((x - 0.5) * 13)
  turn?.x((0.5 - y) * 13)
}

function leave() {
  turn?.x(0)
  turn?.y(0)
}
</script>

<template>
  <div class="tilt" @pointermove="move" @pointerleave="leave">
    <div ref="card" class="card"><slot /></div>
  </div>
</template>

<style scoped>
.tilt {
  perspective: 1000px;
}

.card {
  transform-style: preserve-3d;
}
</style>
