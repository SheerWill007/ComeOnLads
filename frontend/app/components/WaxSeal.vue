<script setup lang="ts">
defineProps<{ checked: boolean; label: string }>()
const emit = defineEmits<{ change: [] }>()

const wax = useTemplateRef('wax')
const motion = useMotion()

async function press(event: Event) {
  const stamping = (event.target as HTMLInputElement).checked
  emit('change')
  await nextTick()
  const { gsap, still } = motion
  if (!stamping || still) return
  gsap
    .timeline()
    .fromTo(
      wax.value,
      { scale: 2.3, rotation: -34, opacity: 0 },
      { scale: 0.92, rotation: -9, opacity: 1, duration: 0.24, ease: 'power3.in' },
    )
    .to(wax.value, { scale: 1, duration: 0.55, ease: 'elastic.out(1.1, 0.45)' })
}
</script>

<template>
  <label class="seal" :title="label">
    <input type="checkbox" :checked="checked" :aria-label="label" @change="press">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="spot" cx="50" cy="50" r="33" />
      <g ref="wax" class="wax" :class="{ on: checked }">
        <path
          class="blob"
          d="M50 5c9 0 13 5 21 8s15 6 18 14 1 13 4 21 1 16-4 22-6 13-14 17-15 2-23 6-16 1-22-4-14-5-19-12-2-14-5-22-1-16 4-22 6-14 14-18S41 5 50 5Z"
        />
        <circle class="well" cx="50" cy="50" r="31" />
        <g class="anchor">
          <circle cx="50" cy="32" r="5" />
          <path d="M50 37v33M40 44h20M31 56c1 9 9 15 19 15s18-6 19-15M31 56l-3 6m3-6 6 4m32-4 3 6m-3-6-6 4" />
        </g>
      </g>
    </svg>
  </label>
</template>

<style scoped>
.seal {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 3.75rem;
  height: 3.75rem;
  cursor: pointer;
}

input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

svg {
  width: 100%;
  overflow: visible;
  pointer-events: none;
}

.spot {
  fill: color-mix(in oklch, var(--paper) 88%, transparent);
  stroke: var(--wax);
  stroke-width: 2.5;
  stroke-dasharray: 5 4.4;
  transition: fill 0.2s;
}

.seal:hover .spot {
  fill: color-mix(in oklch, var(--wax) 32%, var(--paper));
}

input:focus-visible + svg {
  border-radius: 50%;
  outline: 3px solid var(--brass);
  outline-offset: 1px;
}

.wax {
  visibility: hidden;
  transform-origin: 50% 50%;
  rotate: -9deg;
  filter: drop-shadow(0 3px 3px rgb(0 0 0 / 0.5));
}

.wax.on {
  visibility: visible;
}

.blob {
  fill: var(--wax);
  stroke: oklch(0.52 0.17 27);
  stroke-width: 2;
}

.well {
  fill: oklch(0.36 0.135 25);
  stroke: oklch(0.29 0.11 25);
  stroke-width: 3;
}

.anchor {
  fill: none;
  stroke: oklch(0.58 0.17 28);
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
