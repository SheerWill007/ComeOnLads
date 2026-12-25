<script setup lang="ts">
/** A picture in a thin gold line. Without a photo, it's the name's first letter. */
defineProps<{
  image: Image | null
  name: string
  sizes?: string
  eager?: boolean
  /** Show the whole thing, for products, rather than filling the space. */
  whole?: boolean
  /** The photo's description. Leave out where the name is right beside it. */
  fallbackAlt?: string
}>()
</script>

<template>
  <span class="mounted" :class="{ whole }">
    <SitePhoto v-if="image" :image="image" :sizes="sizes" :eager="eager" :fallback-alt="fallbackAlt" />
    <span v-else class="initial" aria-hidden="true">{{ name.trim().charAt(0).toUpperCase() }}</span>
  </span>
</template>

<style scoped>
.mounted {
  position: relative;
  display: block;
  aspect-ratio: var(--shape, 3 / 2);
}

img,
.initial {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.whole img {
  background: #fff;
  object-fit: contain;
}

.initial {
  display: grid;
  place-items: center;
  background: var(--wall);
  color: var(--brass);
  font-family: var(--font-display);
  font-size: 4.5rem;
  line-height: 1;
}
</style>
