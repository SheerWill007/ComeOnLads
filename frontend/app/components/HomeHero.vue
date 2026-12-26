<script setup lang="ts">
/** The first screen of the front page: the film, with the words kept to its foot. */
const props = defineProps<{ title: string; line: string; text: string }>()

// The lettering is as big as the title's length allows.
const letters = computed(() => Math.max(10, props.title.length))
</script>

<template>
  <section class="hero">
    <div class="caption">
      <h1 :style="{ '--letters': letters }">{{ title }}</h1>
      <div class="about">
        <p class="motto">{{ line }}</p>
        <p v-if="text">{{ text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Clear over the film, and shaded only where the menu and the words sit. */
.hero {
  display: grid;
  align-items: end;
  height: 100svh;
  min-height: 30rem;
  margin-top: calc(var(--header) * -1);
  background:
    linear-gradient(rgb(6 20 16 / 0.8), rgb(6 20 16 / 0.72) 4rem, transparent 12rem),
    linear-gradient(transparent 52%, rgb(6 20 16 / 0.62) 76%, rgb(6 20 16 / 0.86));
}

.caption {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1rem 4rem;
  width: min(100% - 2 * var(--edge), 80rem);
  margin-inline: auto;
  padding: 0 1.5rem clamp(1.5rem, 4svh, 2.75rem) 0;
  color: var(--cream);
}

h1 {
  font-size: max(2.65rem, min(calc(98vw / var(--letters)), 17svh));
  line-height: 0.95;
  letter-spacing: -0.025em;
  text-shadow: 0 0.02em 0.16em rgb(4 16 16 / 0.55);
}

.about {
  max-width: 25rem;
  text-wrap: balance;
  font-size: 1.05rem;
  line-height: 1.45;
}

.motto {
  margin-bottom: 0.35rem;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.55rem;
  line-height: 1.15;
}

@media (max-width: 56rem) {
  .hero {
    background:
      linear-gradient(rgb(6 20 16 / 0.8), rgb(6 20 16 / 0.72) 4rem, transparent 12rem),
      linear-gradient(transparent 42%, rgb(6 20 16 / 0.66) 66%, rgb(6 20 16 / 0.88));
  }

  /* Leaves room for the button that pauses the film. */
  .caption {
    padding: 0 0 4.75rem;
  }

  h1 {
    font-size: max(2.65rem, min(calc(190vw / var(--letters)), 15svh));
  }
}
</style>
