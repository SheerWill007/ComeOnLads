<script setup lang="ts">
/** A photo, shown as its pen drawing unless the photo itself is asked for. */
const props = defineProps<{
  image: Image
  /** How wide it appears, so the browser can choose the smaller copy. */
  sizes?: string
  eager?: boolean
  /** Used when the photo has no description of its own. */
  fallbackAlt?: string
  real?: boolean
}>()

// The longest side of each size of drawing, as ink/worker.ts makes them.
const [BIG, SMALL] = [1400, 800]
const srcset = computed(() => {
  const { id, width, height } = props.image
  const longest = Math.max(width ?? 0, height ?? 0)
  if (props.real || !width || longest <= SMALL) return undefined
  const wide = (side: number) => Math.round((width * Math.min(side, longest)) / longest)
  return `${drawingUrl(id, true)} ${wide(SMALL)}w, ${drawingUrl(id)} ${wide(BIG)}w`
})
</script>

<template>
  <img
    :class="{ drawn: !real }"
    :src="real ? photoUrl(image.id) : drawingUrl(image.id)"
    :srcset="srcset"
    :sizes="srcset && (sizes ?? '100vw')"
    :width="image.width ?? undefined"
    :height="image.height ?? undefined"
    :alt="image.alt || fallbackAlt || ''"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
  >
</template>
