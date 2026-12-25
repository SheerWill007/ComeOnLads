<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
useHead({ title: () => (missing.value ? 'Not here' : 'Something broke') })
</script>

<template>
  <div>
    <main class="stack wrap">
      <h1>{{ missing ? 'Not here' : 'Something broke' }}</h1>
      <p>
        {{
          missing
            ? "There's nothing at this address. It may have moved or been taken down."
            : "That's on us, not you. Try again in a minute."
        }}
      </p>
      <p><a href="/">Back to the front page</a></p>
    </main>
  </div>
</template>
