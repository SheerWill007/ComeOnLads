<script setup lang="ts">
/** Status, date, address and sharing details, for anything that's published. */
const props = defineProps<{
  id?: number
  /** What it's called now, for the hints. */
  name: string
  description: string
  noun: string
  /** Its address without the last part, such as /journal. */
  folder: string
  dirty: boolean
  saving: boolean
  problem: string
  preview?: string
}>()
const input = defineModel<Publishing>({ required: true })
const emit = defineEmits<{ save: [status: Publishing['status']]; remove: [] }>()

const state = computed(() => standing(input.value))
const saved = ref(false)
watch(
  () => props.saving,
  (saving, before) => (saved.value = before && !saving && !props.problem),
)
watch(
  () => props.dirty,
  (dirty) => dirty && (saved.value = false),
)

// The date box works in the time zone of whoever is typing.
const date = computed({
  get() {
    if (!input.value.publishedAt) return ''
    const at = new Date(input.value.publishedAt)
    return new Date(at.getTime() - at.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
  },
  set: (local: string) => (input.value.publishedAt = local ? new Date(local).toISOString() : null),
})
const later = computed(() => !!input.value.publishedAt && new Date(input.value.publishedAt) > new Date())
</script>

<template>
  <aside class="panel" aria-label="Publishing">
    <p class="state">
      <strong>{{ id ? state : 'Not saved yet' }}</strong>
      <span v-if="input.publishedAt && state !== 'Draft'" class="quiet">{{ formatDate(input.publishedAt) }}</span>
    </p>

    <div v-if="input.status === 'draft'" class="actions">
      <UiButton type="button" :disabled="saving" @click="emit('save', 'published')">{{ later ? 'Schedule' : 'Publish' }}</UiButton>
      <UiButton type="button" variant="outline" :disabled="saving" @click="emit('save', 'draft')">Save draft</UiButton>
    </div>
    <div v-else class="actions">
      <UiButton type="button" :disabled="saving || !dirty" @click="emit('save', 'published')">Save changes</UiButton>
      <UiButton type="button" variant="outline" :disabled="saving" @click="emit('save', 'draft')">Take down</UiButton>
    </div>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <p class="quiet" role="status">
      {{ saving ? 'Saving…' : dirty ? 'You have unsaved changes.' : saved ? 'Saved.' : '' }}
    </p>

    <p v-if="id" class="links">
      <NuxtLink v-if="preview" :to="preview" target="_blank">Preview what's saved</NuxtLink>
      <NuxtLink v-if="state === 'Published'" :to="`${folder}/${input.slug}`" target="_blank">View on the site</NuxtLink>
    </p>

    <div class="field">
      <UiLabel for="date">Publication date</UiLabel>
      <ClientOnly>
        <UiInput id="date" v-model="date" type="datetime-local" />
        <template #fallback><UiInput id="date" type="datetime-local" /></template>
      </ClientOnly>
      <span class="quiet">Leave empty to use the moment you publish. A later date schedules it.</span>
    </div>

    <label class="check"><input v-model="input.featured" type="checkbox"> Feature on the front page</label>

    <div class="field">
      <UiLabel for="slug">Web address</UiLabel>
      <UiInput id="slug" v-model="input.slug" maxlength="120" placeholder="Made from the name" autocomplete="off" />
      <span class="quiet break-all">{{ folder }}/{{ input.slug || '…' }}</span>
    </div>

    <details>
      <summary>Search and sharing</summary>
      <div class="field">
        <UiLabel for="seo-title">Title in search results</UiLabel>
        <UiInput id="seo-title" v-model="input.seoTitle" maxlength="120" :placeholder="name" />
        <span class="quiet">{{ (input.seoTitle || name).length }} characters. About 60 will show.</span>
      </div>
      <div class="field">
        <UiLabel for="seo-description">Description in search results</UiLabel>
        <UiTextarea id="seo-description" v-model="input.seoDescription" maxlength="320" :placeholder="description" />
        <span class="quiet">{{ (input.seoDescription || description).length }} characters. About 155 will show.</span>
      </div>
      <PhotoField v-model="input.socialImageId" real label="Picture for shared links" hint="Shown as a photo. Without one, the main photo is used." />
    </details>

    <UiAlertDialog v-if="id">
      <UiAlertDialogTrigger as-child>
        <UiButton type="button" variant="link" class="justify-start">Delete this {{ noun }}</UiButton>
      </UiAlertDialogTrigger>
      <UiAlertDialogContent>
        <UiAlertDialogHeader>
          <UiAlertDialogTitle class="text-2xl font-bold">Delete “{{ name }}”?</UiAlertDialogTitle>
          <UiAlertDialogDescription class="text-base">
            It's gone for good, and you can't undo this. To hide it instead, take it down.
          </UiAlertDialogDescription>
        </UiAlertDialogHeader>
        <UiAlertDialogFooter>
          <UiAlertDialogCancel>Keep it</UiAlertDialogCancel>
          <UiAlertDialogAction class="bg-destructive text-foreground" @click="emit('remove')">Delete it</UiAlertDialogAction>
        </UiAlertDialogFooter>
      </UiAlertDialogContent>
    </UiAlertDialog>
  </aside>
</template>

<style scoped>
.panel {
  display: grid;
  align-content: start;
  gap: 1.35rem;
}

.state {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 0.75rem;
  font-size: 1.15rem;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
}

.quiet:empty {
  display: none;
}

details {
  border-block: 1px solid var(--border);
}

details > .field {
  padding-block: 0.6rem;
}

summary {
  padding-block: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
