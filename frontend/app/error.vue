<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useHead({ title: () => (missing.value ? 'Not on the board' : 'Something broke') })
</script>

<template>
  <div class="page">
    <main class="stack">
      <h1>{{ missing ? 'Not on the board' : 'Something broke' }}</h1>
      <p>
        {{
          missing
            ? "There's nothing at this address. It may have been taken down."
            : "That's on us, not you. Try again in a minute."
        }}
      </p>
      <p><a href="/">Back to the list</a></p>
    </main>
  </div>
</template>
