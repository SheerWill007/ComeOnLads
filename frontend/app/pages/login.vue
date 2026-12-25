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
  <div class="paper"><div class="stack wrap">
    <h1>Sign in</h1>
    <p>Only the owner needs to. Everything on the site is free to read.</p>
    <form class="form" @submit.prevent="submit">
      <div class="field">
        <UiLabel for="password">Password</UiLabel>
        <UiInput id="password" v-model="password" type="password" required autocomplete="current-password" />
      </div>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <div class="actions">
        <UiButton type="submit" :disabled="sending">{{ sending ? 'Signing in…' : 'Sign in' }}</UiButton>
      </div>
    </form>
  </div></div>
</template>
