<script setup lang="ts">
defineProps<{ label: string; hint?: string; disabled?: boolean }>()
const photo = defineModel<Photo>({ required: true })

const picker = useTemplateRef('picker')
const preview = ref<string>()

watch(
  photo,
  (value, _, onCleanup) => {
    if (value instanceof File) {
      const url = URL.createObjectURL(value)
      preview.value = url
      onCleanup(() => URL.revokeObjectURL(url))
    } else {
      preview.value = value ? photoUrl(value) : undefined
    }
  },
  { immediate: true },
)

function choose() {
  const file = picker.value?.files?.[0]
  if (file) photo.value = file
  // So that choosing the same file again still counts as a change.
  if (picker.value) picker.value.value = ''
}
</script>

<template>
  <div class="photo">
    <img v-if="preview" :src="preview" alt="The photo you chose">
    <div class="field">
      <UiLabel as="span">{{ label }} <span class="quiet font-normal">(optional)</span></UiLabel>
      <span v-if="hint" class="quiet">{{ hint }}</span>
      <input
        ref="picker"
        class="sr-only"
        type="file"
        accept="image/*"
        tabindex="-1"
        :aria-label="label"
        :disabled="disabled"
        @change="choose"
      >
      <div class="actions">
        <UiButton type="button" variant="outline" :disabled="disabled" @click="picker?.click()">
          {{ photo ? 'Change photo' : 'Add a photo' }}
        </UiButton>
        <UiButton v-if="photo" type="button" variant="link" :disabled="disabled" @click="photo = null">
          Remove photo
        </UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.photo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 1rem 1.5rem;
}

img {
  max-width: 12rem;
  max-height: 12rem;
}
</style>
