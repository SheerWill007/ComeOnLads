<script setup lang="ts">
/** Chooses a photo, saves it straight away and asks what it shows. */
const props = defineProps<{
  label: string
  hint?: string
  longestSide?: number
  /** For the few places that use the photo itself, not its drawing. */
  real?: boolean
}>()
const photo = defineModel<string | null>({ required: true })

const picker = useTemplateRef('picker')
const alt = ref('')
const uploading = ref(false)
const problem = ref('')
const id = useId()

watch(
  photo,
  async (value) => {
    alt.value = ''
    if (!value || import.meta.server) return
    const details = await $fetch<Image>(`/api/images/${value}/details`).catch(() => undefined)
    if (photo.value === value) alt.value = details?.alt ?? ''
  },
  { immediate: true },
)

async function attempt(action: () => Promise<unknown>) {
  problem.value = ''
  try {
    await action()
  } catch (error) {
    problem.value = errorMessage(error)
  }
}

async function choose() {
  const file = picker.value?.files?.[0]
  // So that choosing the same file again still counts as a change.
  if (picker.value) picker.value.value = ''
  if (!file) return
  uploading.value = true
  await attempt(async () => (photo.value = await uploadPhoto(file, props.longestSide)))
  uploading.value = false
}

const describe = () =>
  attempt(() => $fetch(`/api/images/${photo.value}/details`, { method: 'PUT', body: { alt: alt.value } }))
</script>

<template>
  <div class="field photo">
    <UiLabel as="span">{{ label }} <span class="quiet font-normal">(optional)</span></UiLabel>
    <span v-if="hint" class="quiet">{{ hint }}</span>
    <img v-if="photo" :src="real ? photoUrl(photo) : drawingUrl(photo, true)" :alt="real ? 'Your photo' : 'The drawing made from your photo'">
    <input
      ref="picker"
      class="sr-only"
      type="file"
      accept="image/*"
      tabindex="-1"
      :aria-label="label"
      :disabled="uploading"
      @change="choose"
    >
    <div class="actions">
      <UiButton type="button" variant="outline" size="sm" :disabled="uploading" @click="picker?.click()">
        {{ uploading ? 'Drawing it…' : photo ? 'Change photo' : 'Add a photo' }}
      </UiButton>
      <UiButton v-if="photo" type="button" variant="link" size="sm" :disabled="uploading" @click="photo = null">
        Remove photo
      </UiButton>
    </div>
    <div v-if="photo" class="field">
      <UiLabel :for="id" class="font-normal">What it shows, for people who can't see it</UiLabel>
      <UiInput :id="id" v-model="alt" maxlength="300" @change="describe" />
    </div>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
  </div>
</template>

<style scoped>
img {
  max-width: 100%;
  max-height: 12rem;
  justify-self: start;
}
</style>
