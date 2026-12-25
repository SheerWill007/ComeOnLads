<script setup lang="ts">
const props = defineProps<{ post: PostSummary; eager?: boolean }>()

const { isSorted, toggle } = useSorted()
const hanging = useTemplateRef('hanging')
useSway(hanging)

// The same post always gets the same frame.
const frame = computed(() => {
  const sum = [...props.post.slug].reduce((total, letter) => total + letter.charCodeAt(0), 0)
  return (['gilt', 'walnut', 'ebony'] as const)[sum % 3]
})
</script>

<template>
  <li>
    <div ref="hanging" class="hanging">
      <svg class="wire" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M14 20 50 2l36 18" vector-effect="non-scaling-stroke" />
      </svg>
      <TiltCard>
        <NuxtLink :to="`/posts/${post.slug}`" class="moulding" :class="frame">
          <span class="mount">
            <span class="opening">
              <EngravedPhoto v-if="post.imageId" :image-id="post.imageId" :eager="eager" />
              <LetteredPlate v-else :title="post.title" :kind="post.kind" />
            </span>
          </span>
          <span class="glass" />
          <!-- A lettered plate already says its title. -->
          <h3 :class="post.imageId ? 'nameplate' : 'sr-only'">{{ post.title }}</h3>
        </NuxtLink>
        <WaxSeal
          class="stamp"
          :checked="isSorted(post.slug)"
          :label="`Sorted: ${post.title}`"
          @change="toggle(post.slug)"
        />
      </TiltCard>
    </div>
  </li>
</template>

<style scoped>
.hanging {
  position: relative;
  padding-top: 2.4rem;
  transform-origin: 50% 0;
}

.wire {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2.5rem;
  overflow: visible;
}

.wire path {
  fill: none;
  stroke: color-mix(in oklch, var(--brass) 70%, black);
  stroke-width: 1.25;
}

/* The nail. */
.hanging::before {
  position: absolute;
  z-index: 1;
  top: 0.05rem;
  left: 50%;
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f6deA0, var(--brass) 45%, #5b4117);
  box-shadow: 0 2px 3px rgb(0 0 0 / 0.5);
  content: '';
  translate: -50% 0;
}

.moulding {
  --size: clamp(0.7rem, 1.25vw, 1.2rem);
  position: relative;
  display: block;
  text-decoration: none;
}

.mount {
  display: block;
  padding: 9%;
  background: var(--paper);
  box-shadow: inset 0 3px 9px rgb(0 0 0 / 0.38);
}

.opening {
  position: relative;
  display: block;
  aspect-ratio: var(--shape, 3 / 4);
  /* The bevelled cut around the window in the mount. */
  box-shadow: 0 0 0 1px #b9a988, 0 0 0 3px #f7efdc, 0 0 0 4px #cdbd9b;
}

/* A streak of light on the glass, following the cursor. */
.glass {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at var(--x, 50%) var(--y, 0%),
    rgb(255 246 220 / 0.28),
    transparent 46%
  );
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.35s;
}

.moulding:hover .glass {
  opacity: 1;
}

.nameplate {
  position: absolute;
  z-index: 2;
  bottom: calc(var(--size) * -1 - 0.9rem);
  left: 50%;
  width: max-content;
  max-width: 88%;
  padding: 0.28rem 0.8rem 0.34rem;
  border: 1px solid #6e5120;
  background: linear-gradient(100deg, #b98e42, #ecd08c 38%, #c69b4e 62%, #a87c34);
  box-shadow: 0 2px 5px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.5);
  color: #2a1c07;
  font-family: var(--font-sans);
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.15;
  text-align: center;
  text-wrap: balance;
  overflow-wrap: anywhere;
  translate: -50% 0;
}

/* Two classes, so this wins over the seal's own position whatever order they load in. */
.hanging .stamp {
  position: absolute;
  z-index: 2;
  right: calc(clamp(0.7rem, 1.25vw, 1.2rem) * -0.35);
  bottom: 14%;
}

@media (max-width: 48rem) {
  .nameplate {
    max-width: 96%;
    padding-inline: 0.55rem;
    font-size: 0.875rem;
  }

  .hanging .stamp {
    right: -0.6rem;
    bottom: 1.5rem;
    scale: 0.82;
  }
}
</style>
