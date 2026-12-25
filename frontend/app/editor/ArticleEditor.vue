<script setup lang="ts">
import { NodeSelection } from '@tiptap/pm/state'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { extensions } from './extensions'

const content = defineModel<Block>({ required: true })
const emit = defineEmits<{ ready: [] }>()

const picker = useTemplateRef('picker')
const files = useTemplateRef('files')
const linking = ref(false)
const href = ref('')
const uploading = ref(false)
const problem = ref('')

const editor = useEditor({
  extensions,
  content: toRaw(content.value),
  editorProps: {
    attributes: { 'aria-label': 'Article', role: 'textbox', 'aria-multiline': 'true' },
    // A photo that's pasted or dropped in is uploaded like any other.
    handlePaste: (_view, event) => addPhotos(event.clipboardData?.files),
    handleDrop: (_view, event, _slice, moved) => !moved && addPhotos(event.dataTransfer?.files),
  },
  onUpdate: ({ editor: at }) => (content.value = at.getJSON() as Block),
  onCreate: async ({ editor: at }) => {
    // The editor tidies what it's given. That isn't a change anyone made.
    await nextTick()
    content.value = at.getJSON() as Block
    await nextTick()
    emit('ready')
  },
})

const run = () => editor.value!.chain().focus()

/** Puts a block after the cursor, with an empty line below it to carry on from. */
function insert(type: string, attrs: Record<string, unknown>) {
  const { selection } = editor.value!.state
  const blocks = [{ type, attrs }, { type: 'paragraph' }]
  // Inserting over a selected block would replace it.
  if (selection instanceof NodeSelection) run().insertContentAt(selection.to, blocks).run()
  else run().insertContent(blocks).run()
}

function addPhotos(list?: FileList | null) {
  const photos = [...(list ?? [])].filter(({ type }) => type.startsWith('image/'))
  if (!photos.length) return false
  upload(photos)
  return true
}

async function upload(photos: File[]) {
  uploading.value = true
  problem.value = ''
  try {
    for (const photo of photos) insert('photo', { imageId: await uploadPhoto(photo) })
  } catch (error) {
    problem.value = errorMessage(error)
  } finally {
    uploading.value = false
    if (files.value) files.value.value = ''
  }
}

function startLink() {
  href.value = editor.value!.getAttributes('link').href ?? ''
  linking.value = true
}

function finishLink() {
  const to = href.value.trim()
  const link = run().extendMarkRange('link')
  if (!to) link.unsetLink().run()
  else link.setLink({ href: /^([a-z]+:|\/|#)/i.test(to) ? to : `https://${to}` }).run()
  linking.value = false
}

const active = (name: string, attrs?: Record<string, unknown>) => editor.value?.isActive(name, attrs)
const styles = [
  { label: 'Text', on: () => active('paragraph'), press: () => run().setParagraph().run() },
  { label: 'Heading', on: () => active('heading', { level: 2 }), press: () => run().toggleHeading({ level: 2 }).run() },
  { label: 'Subheading', on: () => active('heading', { level: 3 }), press: () => run().toggleHeading({ level: 3 }).run() },
  { label: 'Bold', on: () => active('bold'), press: () => run().toggleBold().run() },
  { label: 'Italic', on: () => active('italic'), press: () => run().toggleItalic().run() },
  { label: 'Link', on: () => active('link'), press: startLink },
  { label: 'Bullets', on: () => active('bulletList'), press: () => run().toggleBulletList().run() },
  { label: 'Numbers', on: () => active('orderedList'), press: () => run().toggleOrderedList().run() },
  { label: 'Checklist', on: () => active('taskList'), press: () => run().toggleTaskList().run() },
  { label: 'Quote', on: () => active('blockquote'), press: () => run().toggleBlockquote().run() },
]
const inserts = [
  { label: 'Product', press: () => picker.value?.open() },
  { label: 'Product group', press: () => insert('productGroup', { layout: 'cards' }) },
  { label: 'Comparison', press: () => insert('productGroup', { layout: 'table' }) },
  { label: 'Photo', press: () => files.value?.click() },
  { label: 'Table', press: () => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { label: 'Related articles', press: () => insert('relatedArticles', {}) },
  { label: 'Line', press: () => run().setHorizontalRule().run() },
]
const table = [
  { label: 'Add row', press: () => run().addRowAfter().run() },
  { label: 'Add column', press: () => run().addColumnAfter().run() },
  { label: 'Delete row', press: () => run().deleteRow().run() },
  { label: 'Delete column', press: () => run().deleteColumn().run() },
  { label: 'Delete table', press: () => run().deleteTable().run() },
]
</script>

<template>
  <div class="editor">
    <div class="tools">
      <div role="toolbar" aria-label="Style" @mousedown.prevent>
        <button v-for="{ label, on, press } in styles" :key="label" type="button" :aria-pressed="!!on()" @click="press">
          {{ label }}
        </button>
        <button type="button" :disabled="!editor?.can().undo()" @click="run().undo().run()">Undo</button>
        <button type="button" :disabled="!editor?.can().redo()" @click="run().redo().run()">Redo</button>
      </div>
      <div role="toolbar" aria-label="Insert" @mousedown.prevent>
        <span class="quiet">Insert</span>
        <button v-for="{ label, press } in inserts" :key="label" type="button" @click="press">{{ label }}</button>
      </div>
      <div v-if="active('table')" role="toolbar" aria-label="Table" @mousedown.prevent>
        <span class="quiet">Table</span>
        <button v-for="{ label, press } in table" :key="label" type="button" @click="press">{{ label }}</button>
      </div>
      <form v-if="linking" @submit.prevent="finishLink" @keydown.esc="linking = false">
        <UiInput v-model="href" placeholder="https://, or empty to remove the link" aria-label="Link to" autofocus />
        <UiButton type="submit" size="sm">Set link</UiButton>
        <UiButton type="button" variant="link" size="sm" @click="linking = false">Cancel</UiButton>
      </form>
      <p v-if="uploading" class="quiet" role="status">Uploading your photo…</p>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    </div>
    <input
      ref="files"
      class="sr-only"
      type="file"
      accept="image/*"
      multiple
      tabindex="-1"
      aria-label="Photos to insert"
      @change="addPhotos(files?.files)"
    >
    <EditorContent class="prose" :editor="editor" />
    <AdminItemPicker ref="picker" kind="products" @pick="insert('productCard', { productId: $event })" />
  </div>
</template>

<style scoped>
.editor {
  border: 1px solid var(--input);
  background: var(--background);
}

.tools {
  position: sticky;
  z-index: 5;
  top: var(--header);
  border-bottom: 1px solid var(--border);
  background: var(--secondary);
}

[role='toolbar'],
.tools form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 0.15rem 0.6rem;
}

[role='toolbar'] + * {
  border-top: 1px solid var(--border);
}

.tools form {
  gap: 0.75rem;
  padding-block: 0.6rem;
}

.tools form > :first-child {
  flex: 1 1 16rem;
}

.tools > p,
.tools span {
  padding: 0.4rem 0.65rem;
  font-style: italic;
}

[role='toolbar'] button {
  min-height: 2.6rem;
  padding-inline: 0.65rem;
  font-size: 1.05rem;
  cursor: pointer;
}

[role='toolbar'] button:hover {
  background: var(--accent);
}

[role='toolbar'] button:disabled {
  opacity: 0.35;
  pointer-events: none;
}

[aria-pressed='true'] {
  background: var(--primary);
  color: var(--primary-foreground);
}

[role='toolbar'] [aria-pressed='true']:hover {
  background: var(--primary);
}

.prose {
  display: block;
  padding: 1.75rem clamp(1rem, 3vw, 2.5rem) 5rem;
}

.prose :deep(.ProseMirror) {
  display: grid;
  gap: 1.1rem;
  max-width: 44rem;
  min-height: 24rem;
  align-content: start;
  margin-inline: auto;
  outline: none;
}

.editor:has(:deep(.ProseMirror:focus-visible)) {
  border-color: var(--ring);
}

.prose :deep(.is-editor-empty:first-child::before) {
  float: left;
  height: 0;
  color: var(--muted-foreground);
  content: attr(data-placeholder);
  pointer-events: none;
}

.prose :deep([data-type='taskList'] li) {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.75rem;
}

.prose :deep(.selectedCell) {
  background: var(--accent);
}

.prose :deep(td p),
.prose :deep(th p) {
  margin: 0;
}
</style>
