<script setup lang="ts">
import { NodeViewWrapper } from '@tiptap/vue-3'

/** The border and name around a block, with a handle to drag it by. */
defineProps<{ name: string; selected: boolean }>()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <NodeViewWrapper class="block" :class="{ selected }">
    <div class="bar" contenteditable="false">
      <span class="handle" data-drag-handle title="Drag to move">⠿ {{ name }}</span>
      <button type="button" :aria-label="`Remove this ${name.toLowerCase()}`" @click="emit('remove')">Remove</button>
    </div>
    <div class="inside" contenteditable="false"><slot /></div>
  </NodeViewWrapper>
</template>

<style scoped>
.block {
  border: 1px solid var(--border);
  background: var(--secondary);
  font-size: 1.1rem;
  line-height: 1.45;
}

.selected {
  outline: 2px solid var(--ring);
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-inline: 1rem;
  border-bottom: 1px solid var(--border);
}

.handle {
  color: var(--muted-foreground);
  font-style: italic;
  cursor: grab;
}

button {
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
  cursor: pointer;
}

.inside {
  display: grid;
  gap: 0.85rem;
  padding: 1rem;
}
</style>
