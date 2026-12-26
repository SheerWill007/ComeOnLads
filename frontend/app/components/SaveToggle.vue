<script setup lang="ts">
/*
 * Watermelon UI's save toggle (MIT, ui.watermelon.sh), rewritten for Vue. The
 * button closes to a circle, the wax goes on, and it opens again as saved.
 */
const props = defineProps<{ saved: boolean; idleText: string; savedText: string }>()
const emit = defineEmits<{ change: [] }>()

const motion = useMotion()
const pressing = ref(false)
const state = computed(() => (pressing.value ? 'pressing' : props.saved ? 'saved' : 'idle'))
let timer: ReturnType<typeof setTimeout>
onBeforeUnmount(() => clearTimeout(timer))

function press() {
  if (!props.saved && !motion.still) {
    pressing.value = true
    timer = setTimeout(() => (pressing.value = false), 720)
  }
  emit('change')
}
</script>

<template>
  <button type="button" class="toggle" :class="state" :aria-pressed="saved" @click="press">
    <Transition name="swap">
      <span v-if="state === 'idle'" key="idle">{{ idleText }}</span>
      <span v-else-if="state === 'pressing'" key="pressing" class="drop" />
      <span v-else key="saved"><i class="drop small" />{{ savedText }}</span>
    </Transition>
  </button>
</template>

<style scoped>
.toggle {
  position: relative;
  width: 13rem;
  height: 3.5rem;
  border: 1px solid var(--brass);
  border-radius: 1.75rem;
  background: var(--brass);
  color: var(--ink);
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
  /* A spring, near enough. */
  transition:
    width 0.45s linear(0, 0.36 14%, 0.98 32%, 1.07 44%, 1.02 62%, 0.99 78%, 1),
    background-color 0.2s,
    color 0.2s;
}

.pressing {
  width: 3.5rem;
  background: var(--paper);
}

.saved {
  background: transparent;
  color: var(--foreground);
}

.toggle:active {
  scale: 0.97;
}

span {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  white-space: nowrap;
}

.drop {
  inset: 0.55rem;
  border: 2px solid oklch(0.52 0.17 27);
  border-radius: 47% 53% 50% 50% / 52% 47% 53% 48%;
  background: var(--wax);
  box-shadow: inset 0 0 0 0.35rem oklch(0.36 0.135 25);
}

.small {
  width: 1.4rem;
  height: 1.4rem;
  border-width: 1px;
  box-shadow: inset 0 0 0 0.2rem oklch(0.36 0.135 25);
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s, transform 0.3s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.25s;
}

.swap-enter-from {
  opacity: 0;
  filter: blur(4px);
  transform: translateY(0.9rem);
}

.swap-enter-from.drop {
  transform: scale(1.9) rotate(-30deg);
}

.swap-leave-to {
  opacity: 0;
  filter: blur(4px);
  transform: translateY(-0.9rem);
}

@media (prefers-reduced-motion: reduce) {
  .toggle,
  .swap-enter-active,
  .swap-leave-active {
    transition: none;
  }
}
</style>
