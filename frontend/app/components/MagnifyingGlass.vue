<script setup lang="ts">
/*
 * Aceternity UI's lens, by way of Inspira UI's Vue version (both MIT), given a
 * brass rim and a handle.
 */
const ZOOM = 2.3
const box = useTemplateRef('box')
const over = ref(false)
const at = reactive({ x: 0, y: 0, width: 0, height: 0 })

function move(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const { left, top, width, height } = box.value!.getBoundingClientRect()
  Object.assign(at, { x: event.clientX - left, y: event.clientY - top, width, height })
  over.value = true
}
</script>

<template>
  <div ref="box" class="box" @pointermove="move" @pointerleave="over = false">
    <slot />
    <Transition name="lens">
      <div v-if="over" class="lens" :style="{ left: `${at.x}px`, top: `${at.y}px` }" aria-hidden="true">
        <div class="view">
          <div
            class="copy"
            :style="{
              width: `${at.width}px`,
              height: `${at.height}px`,
              transform: `scale(${ZOOM}) translate(${-at.x}px, ${-at.y}px)`,
            }"
          >
            <!-- Give it something else to show up close, or it shows the same. -->
            <slot name="closer"><slot /></slot>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.box {
  position: relative;
}

@media (hover: hover) {
  .box {
    cursor: none;
  }
}

.lens {
  --width: 12rem;
  position: absolute;
  z-index: 5;
  width: var(--width);
  height: var(--width);
  margin: calc(var(--width) / -2) 0 0 calc(var(--width) / -2);
  pointer-events: none;
}

.view {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 0.6rem solid;
  border-color: #f2d795 #b98e42 #7c5a22 #dcb769;
  border-radius: 50%;
  background: var(--paper);
  box-shadow: 0 1rem 2rem rgb(0 0 0 / 0.5), inset 0 0 1.2rem rgb(0 0 0 / 0.45);
}

.copy {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-origin: 0 0;
}

/* The handle. */
.lens::before {
  position: absolute;
  top: 82%;
  left: 82%;
  width: 7.5rem;
  height: 1.35rem;
  border-radius: 0.3rem 0.8rem 0.8rem 0.3rem;
  background: linear-gradient(#7a4a2a, #3a1f10 70%), #3a1f10;
  box-shadow: inset 0.9rem 0 0 #c69b4e, 0 0.6rem 1rem rgb(0 0 0 / 0.4);
  content: '';
  rotate: 45deg;
  transform-origin: 0 50%;
}

.lens-enter-active,
.lens-leave-active {
  transition: opacity 0.2s, scale 0.25s ease-out;
}

.lens-enter-from,
.lens-leave-to {
  opacity: 0;
  scale: 0.7;
}
</style>
