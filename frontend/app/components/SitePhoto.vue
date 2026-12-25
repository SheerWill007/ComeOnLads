<script setup lang="ts">
const props = defineProps<{
  image: Image
  /** How wide it appears, so the browser can choose the smaller copy. */
  sizes?: string
  eager?: boolean
  /** Used when the photo has no description of its own. */
  fallbackAlt?: string
}>()

const SMALL = 800
const srcset = computed(() => {
  const { id, width, height } = props.image
  const longest = Math.max(width ?? 0, height ?? 0)
  if (!width || longest <= SMALL) return undefined
  return `${photoUrl(id, true)} ${Math.round((width * SMALL) / longest)}w, ${photoUrl(id)} ${width}w`
})
</script>

<template>
  <img
    :src="photoUrl(image.id)"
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
