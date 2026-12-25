<script setup lang="ts">
useHead({ title: 'Sign in' })

const route = useRoute()
const { refresh } = await useOwner()
const password = ref('')
const sending = ref(false)
const problem = ref('')

async function submit() {
  sending.value = true
  problem.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { password: password.value } })
    await refresh()
    // Only ever go to our own admin pages, whatever the address bar says.
    const next = String(route.query.next ?? '')
    await navigateTo(next.startsWith('/admin') ? next : '/admin')
  } catch (error) {
    problem.value = errorMessage(error)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="stack">
    <h1>Sign in</h1>
    <p>Only needed to post. Reading the list is open to everyone.</p>
    <form class="form" @submit.prevent="submit">
      <label class="field">
        Password
        <input v-model="password" type="password" required autocomplete="current-password">
      </label>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <div class="actions">
        <button class="button" :disabled="sending">{{ sending ? 'Signing in…' : 'Sign in' }}</button>
      </div>
    </form>
  </div>
</template>
