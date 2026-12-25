<script setup lang="ts">
/** A window for choosing products or articles, with a quick way to add a product. */
const props = defineProps<{ kind: 'products' | 'articles'; without?: number[] }>()
const emit = defineEmits<{ pick: [id: number] }>()

const dialog = useTemplateRef('dialog')
const words = ref('')
const { data: items, refresh } = useCatalogue(props.kind)
const shown = computed(() => {
  const wanted = words.value.toLowerCase().trim()
  return items.value.filter(
    (item) => !props.without?.includes(item.id) && nameOf(item).toLowerCase().includes(wanted),
  )
})

const fresh = reactive({ name: '', merchant: '', url: '' })
const adding = ref(false)
const problem = ref('')

function open() {
  words.value = problem.value = ''
  adding.value = false
  refresh()
  dialog.value?.showModal()
}

function pick(id: number) {
  dialog.value?.close()
  emit('pick', id)
}

async function add() {
  problem.value = ''
  try {
    const { id } = await $fetch<{ id: number }>('/api/admin/products', {
      method: 'POST',
      body: { ...fresh, url: fresh.url.trim() || null },
    })
    await refresh()
    Object.assign(fresh, { name: '', merchant: '', url: '' })
    pick(id)
  } catch (error) {
    problem.value = errorMessage(error)
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="paper" data-lenis-prevent :aria-label="kind === 'products' ? 'Choose a product' : 'Choose an article'">
    <header>
      <h2>{{ kind === 'products' ? 'Choose a product' : 'Choose an article' }}</h2>
      <UiButton type="button" variant="link" size="sm" @click="dialog?.close()">Close</UiButton>
    </header>

    <template v-if="!adding">
      <UiInput v-model="words" type="search" placeholder="Find by name" aria-label="Find by name" autofocus />
      <ul>
        <li v-for="item in shown" :key="item.id">
          <button type="button" @click="pick(item.id)">
            <img v-if="item.image" :src="photoUrl(item.image.id, true)" alt="">
            <span v-else class="blank" />
            <span>{{ nameOf(item) }}</span>
            <span v-if="standing(item) !== 'Published'" class="quiet">{{ standing(item) }}</span>
          </button>
        </li>
      </ul>
      <p v-if="!shown.length" class="quiet">{{ items.length ? 'Nothing by that name.' : 'There are none yet.' }}</p>
      <UiButton v-if="kind === 'products'" type="button" variant="outline" @click="(adding = true), (fresh.name = words)">
        Add a new product
      </UiButton>
    </template>

    <form v-else class="form" @submit.prevent="add">
      <p class="quiet">It's saved as a draft. Add its photo and details, then publish it, from Products.</p>
      <div class="field">
        <UiLabel for="fresh-name">Name</UiLabel>
        <UiInput id="fresh-name" v-model="fresh.name" required maxlength="160" />
      </div>
      <div class="field">
        <UiLabel for="fresh-merchant">Shop <span class="quiet font-normal">(optional)</span></UiLabel>
        <UiInput id="fresh-merchant" v-model="fresh.merchant" maxlength="120" />
      </div>
      <div class="field">
        <UiLabel for="fresh-url">Link to buy it <span class="quiet font-normal">(optional)</span></UiLabel>
        <UiInput id="fresh-url" v-model="fresh.url" type="url" placeholder="https://" />
      </div>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <div class="actions">
        <UiButton type="submit">Add and insert</UiButton>
        <UiButton type="button" variant="link" @click="adding = false">Back</UiButton>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(92vw, 38rem);
  max-height: 84vh;
  margin: auto;
  padding: 1.5rem;
  border: 1px solid var(--border);
  font-size: 1.125rem;
  line-height: 1.45;
}

dialog[open] {
  display: grid;
  align-content: start;
  gap: 1rem;
}

dialog::backdrop {
  background: rgb(0 0 0 / 0.6);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

header h2 {
  margin: 0;
  font-size: 1.8rem;
}

ul {
  display: block;
  max-height: 44vh;
  overflow-y: auto;
  border-top: 1px solid var(--border);
}

li {
  border-bottom: 1px solid var(--border);
}

li button {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 0.5rem 0.25rem;
  text-align: left;
  cursor: pointer;
}

li button:hover {
  background: var(--accent);
}

img,
.blank {
  width: 2.75rem;
  height: 2.75rem;
  background: var(--muted);
  object-fit: cover;
}
</style>
