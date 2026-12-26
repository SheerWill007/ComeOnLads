<script setup lang="ts">
type Item = Label & { id: number; count: number } & Partial<LabelDetails>

/** Adds, edits, orders and deletes one kind of label. */
const props = defineProps<{
  kind: 'types' | 'categories' | 'product-categories' | 'tags'
  heading: string
  hint: string
  one: string
  counts: [string, string]
  items: Item[]
}>()
const emit = defineEmits<{ change: [] }>()

const url = `/api/admin/labels/${props.kind}`
const simple = props.kind === 'tags'
const editing = ref<number | 'new'>()
const problem = ref('')
const form = reactive({ name: '', slug: '', description: '', imageId: null as string | null, inMenu: true })
const id = useId()

function edit(item?: Item) {
  problem.value = ''
  editing.value = item?.id ?? 'new'
  Object.assign(form, {
    name: item?.name ?? '',
    slug: item?.slug ?? '',
    description: item?.description ?? '',
    imageId: item?.imageId ?? null,
    inMenu: item?.inMenu ?? true,
  })
}

async function attempt(action: () => Promise<unknown>) {
  problem.value = ''
  try {
    await action()
    editing.value = undefined
    emit('change')
  } catch (error) {
    problem.value = errorMessage(error)
  }
}

const save = () =>
  attempt(() =>
    editing.value === 'new'
      ? $fetch(url, { method: 'POST', body: form })
      : $fetch(`${url}/${editing.value}`, { method: 'PUT', body: form }),
  )
const remove = (item: Item) => attempt(() => $fetch<unknown>(`${url}/${item.id}`, { method: 'DELETE' }))

function move(from: number, by: number) {
  const ids = props.items.map((item) => item.id)
  ids.splice(from + by, 0, ...ids.splice(from, 1))
  return attempt(() => $fetch(`${url}/order`, { method: 'PUT', body: { ids } }))
}
</script>

<template>
  <section>
    <div class="top">
      <h2>{{ heading }}</h2>
      <UiButton type="button" variant="outline" size="sm" @click="edit()">Add a {{ one }}</UiButton>
    </div>
    <p class="quiet">{{ hint }}</p>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>

    <ul>
      <li v-for="(item, index) in [...(editing === 'new' ? [undefined] : []), ...items]" :key="item?.id ?? 'new'">
        <form v-if="editing === (item?.id ?? 'new')" class="form" @submit.prevent="save">
          <div class="field">
            <UiLabel :for="`${id}-name`">Name</UiLabel>
            <UiInput :id="`${id}-name`" v-model="form.name" required maxlength="80" autofocus />
          </div>
          <template v-if="!simple">
            <div class="field">
              <UiLabel :for="`${id}-slug`">Web address</UiLabel>
              <UiInput :id="`${id}-slug`" v-model="form.slug" maxlength="120" placeholder="Made from the name" />
            </div>
            <div class="field">
              <UiLabel :for="`${id}-description`">Description <span class="quiet font-normal">(optional)</span></UiLabel>
              <UiTextarea :id="`${id}-description`" v-model="form.description" maxlength="600" />
            </div>
            <PhotoField v-model="form.imageId" real label="Picture for shared links" />
            <label v-if="kind === 'types'" class="check"><input v-model="form.inMenu" type="checkbox"> Show it in the menu</label>
          </template>
          <div class="actions">
            <UiButton type="submit" size="sm">Save</UiButton>
            <UiButton type="button" variant="link" size="sm" @click="editing = undefined">Cancel</UiButton>
          </div>
        </form>
        <div v-else-if="item" class="line">
          <span class="name">
            {{ item.name }}
            <span class="quiet">{{ item.count }} {{ item.count === 1 ? counts[0] : counts[1] }}<template v-if="item.inMenu === false">, not in the menu</template></span>
          </span>
          <AdminMoveButtons
            v-if="!simple && !editing"
            fixed
            :name="item.name"
            :first="index === 0"
            :last="index === items.length - 1"
            @move="move(index, $event)"
          />
          <UiButton type="button" variant="link" size="sm" :aria-label="`Edit ${item.name}`" @click="edit(item)">Edit</UiButton>
          <UiAlertDialog>
            <UiAlertDialogTrigger as-child>
              <UiButton type="button" variant="link" size="sm" :aria-label="`Delete ${item.name}`">Delete</UiButton>
            </UiAlertDialogTrigger>
            <UiAlertDialogContent>
              <UiAlertDialogHeader>
                <UiAlertDialogTitle class="text-2xl font-bold">Delete “{{ item.name }}”?</UiAlertDialogTitle>
                <UiAlertDialogDescription class="text-base">
                  You can't undo this.
                  {{ item.count ? `The ${item.count} ${item.count === 1 ? counts[0] : counts[1]} in it will stay, without this ${one}.` : '' }}
                </UiAlertDialogDescription>
              </UiAlertDialogHeader>
              <UiAlertDialogFooter>
                <UiAlertDialogCancel>Keep it</UiAlertDialogCancel>
                <UiAlertDialogAction class="bg-destructive text-foreground" @click="remove(item)">Delete it</UiAlertDialogAction>
              </UiAlertDialogFooter>
            </UiAlertDialogContent>
          </UiAlertDialog>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
}

ul {
  border-top: 1px solid var(--border);
}

li {
  border-bottom: 1px solid var(--border);
}

.form {
  padding-block: 1.25rem;
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 0.75rem;
  min-height: 3.25rem;
}

.name {
  flex: 1 1 12rem;
}

.name .quiet {
  margin-left: 0.5rem;
}
</style>
