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
  imageId: null,
})
const photo = ref<Photo>(props.post?.imageId ?? null)
const saving = ref(false)
const problem = ref('')

async function submit() {
  saving.value = true
  problem.value = ''
  try {
    // Keep the id, so trying again after a problem doesn't upload it twice.
    photo.value = input.imageId = await savePhoto(photo.value, 1400)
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
    <div class="field">
      <UiLabel id="kind-label" as="span">What is it?</UiLabel>
      <UiRadioGroup v-model="input.kind" class="flex flex-wrap gap-x-7 gap-y-0" aria-labelledby="kind-label">
        <UiLabel class="choice"><UiRadioGroupItem value="do" /> Something to do</UiLabel>
        <UiLabel class="choice"><UiRadioGroupItem value="have" /> Something to have</UiLabel>
      </UiRadioGroup>
    </div>

    <div class="field">
      <UiLabel for="title">Title</UiLabel>
      <UiInput id="title" v-model="input.title" type="text" required maxlength="120" autocomplete="off" />
    </div>

    <div class="field">
      <UiLabel for="body">Details <span class="quiet font-normal">(optional)</span></UiLabel>
      <UiTextarea id="body" v-model="input.body" class="min-h-52" maxlength="20000" />
    </div>

    <PhotoField v-model="photo" label="Photo" hint="Upright photos fit best." :disabled="saving" />

    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>

    <div class="actions">
      <UiButton type="submit" :disabled="saving">{{ saving ? 'Saving…' : action }}</UiButton>
      <UiButton as-child variant="link"><NuxtLink to="/admin">Cancel</NuxtLink></UiButton>
    </div>
  </form>
</template>

<style scoped>
.choice {
  min-height: 2.75rem;
  font-weight: 400;
  cursor: pointer;
}
</style>
