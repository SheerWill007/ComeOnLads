<script setup lang="ts">
const props = defineProps<{
  post?: Post
  action: string
  save: (input: PostInput) => Promise<unknown>
}>()

const input = reactive<PostInput>({
  title: props.post?.title ?? '',
  kind: props.post?.kind ?? 'do',
  body: props.post?.body ?? '',
})
const saving = ref(false)
const problem = ref('')

async function submit() {
  saving.value = true
  problem.value = ''
  try {
    await props.save(input)
  } catch (error) {
    problem.value =
      (error as { statusCode?: number }).statusCode === 401
        ? "You've been signed out. Sign in again in another tab, then come back and save. Your words are still here."
        : errorMessage(error)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <fieldset class="kinds">
      <legend>What is it?</legend>
      <label><input v-model="input.kind" type="radio" value="do"> Something to do</label>
      <label><input v-model="input.kind" type="radio" value="have"> Something to have</label>
    </fieldset>

    <label class="field">
      Title
      <input v-model="input.title" type="text" required maxlength="120" autocomplete="off">
    </label>

    <label class="field">
      <span>Details <span class="muted">(optional)</span></span>
      <textarea v-model="input.body" rows="10" maxlength="20000" />
    </label>

    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>

    <div class="actions">
      <button class="button" :disabled="saving">{{ saving ? 'Saving…' : action }}</button>
      <NuxtLink to="/admin">Cancel</NuxtLink>
    </div>
  </form>
</template>

<style scoped>
.kinds {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.kinds legend {
  padding: 0;
  font-weight: 650;
}

.kinds label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  cursor: pointer;
}

.kinds input {
  width: 1.15rem;
  height: 1.15rem;
  margin: 0;
  accent-color: var(--ink);
}
</style>
