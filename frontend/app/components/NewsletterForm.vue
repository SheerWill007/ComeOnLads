<script setup lang="ts">
const email = ref('')
const website = ref('')
const state = ref<'idle' | 'sending' | 'done'>('idle')
const problem = ref('')
const id = useId()

async function submit() {
  state.value = 'sending'
  problem.value = ''
  try {
    await $fetch('/api/subscribers', {
      method: 'POST',
      body: { email: email.value, website: website.value },
    })
    state.value = 'done'
  } catch (error) {
    problem.value = errorMessage(error)
    state.value = 'idle'
  }
}
</script>

<template>
  <p v-if="state === 'done'" class="done" role="status">You're on the list. Thank you.</p>
  <form v-else @submit.prevent="submit">
    <UiLabel :for="id">Your email address</UiLabel>
    <div class="line">
      <UiInput :id="id" v-model="email" type="email" required maxlength="254" autocomplete="email" />
      <UiButton type="submit" :disabled="state === 'sending'">
        {{ state === 'sending' ? 'Adding you…' : 'Join the list' }}
      </UiButton>
    </div>
    <!-- Only bots see this, and filling it in gives them away. -->
    <input v-model="website" class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <p class="quiet">Used only to send you these letters.</p>
  </form>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.6rem;
  width: min(100%, 34rem);
  text-align: left;
}

.line {
  display: flex;
  gap: 0.75rem;
}

.trap {
  position: absolute;
  left: -200vw;
}

.done {
  font-size: 1.25rem;
}

@media (max-width: 40rem) {
  .line {
    flex-direction: column;
  }
}
</style>
