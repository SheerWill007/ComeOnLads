<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Newsletter' })

interface Subscriber {
  id: number
  email: string
  createdAt: string
}
const { data: people, error, refresh } = await useFetch<Subscriber[]>('/api/admin/subscribers', { default: () => [] })
const problem = ref('')

function download() {
  const rows = people.value.map(({ email, createdAt }) => `${email},${createdAt}`)
  const url = URL.createObjectURL(new Blob([['email,joined', ...rows].join('\n')], { type: 'text/csv' }))
  Object.assign(document.createElement('a'), { href: url, download: 'comeonlads-newsletter.csv' }).click()
  URL.revokeObjectURL(url)
}

async function remove(person: Subscriber) {
  problem.value = ''
  try {
    await $fetch<unknown>(`/api/admin/subscribers/${person.id}`, { method: 'DELETE' })
    await refresh()
  } catch (cause) {
    problem.value = errorMessage(cause)
  }
}
</script>

<template>
  <AdminShell heading="Newsletter">
    <template #actions>
      <UiButton v-if="people.length" type="button" variant="outline" @click="download">Download the list</UiButton>
    </template>
    <p v-if="problem || error" class="problem" role="alert">
      {{ problem || "The list won't load right now. Try again in a minute." }}
    </p>
    <p class="quiet">
      People who have asked for your letters. The site keeps the list, but it can't send emails itself: download it and use
      it with an email service.
    </p>
    <p v-if="!people.length && !error">Nobody has joined yet.</p>
    <ul v-else>
      <li v-for="person in people" :key="person.id">
        <span>{{ person.email }}</span>
        <span class="quiet">{{ formatDate(person.createdAt) }}</span>
        <UiAlertDialog>
          <UiAlertDialogTrigger as-child>
            <UiButton type="button" variant="link" size="sm" :aria-label="`Remove ${person.email}`">Remove</UiButton>
          </UiAlertDialogTrigger>
          <UiAlertDialogContent>
            <UiAlertDialogHeader>
              <UiAlertDialogTitle class="text-3xl font-normal">Remove {{ person.email }}?</UiAlertDialogTitle>
              <UiAlertDialogDescription class="text-lg">They'd have to join again themselves.</UiAlertDialogDescription>
            </UiAlertDialogHeader>
            <UiAlertDialogFooter>
              <UiAlertDialogCancel>Keep them</UiAlertDialogCancel>
              <UiAlertDialogAction class="bg-destructive text-foreground" @click="remove(person)">Remove them</UiAlertDialogAction>
            </UiAlertDialogFooter>
          </UiAlertDialogContent>
        </UiAlertDialog>
      </li>
    </ul>
  </AdminShell>
</template>

<style scoped>
ul {
  max-width: 52rem;
  margin-top: 1.5rem;
  border-top: 1px solid var(--border);
}

li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0 1.5rem;
  border-bottom: 1px solid var(--border);
  overflow-wrap: anywhere;
}
</style>
